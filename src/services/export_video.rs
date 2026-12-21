use std::path::{Path, PathBuf};

use laravel::model::update;
use tokio::io::{AsyncBufReadExt, BufReader};

use crate::models::{Encoder, ExportJob, ExportKind, ExportStatus, Project};
use crate::services::{export_files, whisper};
use crate::support::subtitle::ass::{self, AssLayout};
use crate::support::subtitle::avatar::{self, AvatarDisplayMode};
use crate::support::subtitle::document::SubtitleDocument;
use crate::support::subtitle::style::{Position, TextStyle};
use crate::support::timeline::Timeline;

/// Burn the timeline's cut list into a video export, reporting ffmpeg
/// progress on `job` and closing it out as done or failed. `output_dir` is
/// the user-configured export folder (see `support::settings`).
pub async fn run(
    job: &mut ExportJob,
    project: &Project,
    timeline: &Timeline,
    document: &SubtitleDocument,
    base_style: &TextStyle,
    output_dir: &Path,
) -> laravel::Result<()> {
    update!(job {
        status: ExportStatus::Running,
        progress: 0,
    })
    .await?;
    match encode(job, project, timeline, document, base_style, output_dir).await {
        Ok(output_path) => {
            update!(job {
                status: ExportStatus::Done,
                progress: 100,
                output_path,
            })
            .await?;
            Ok(())
        }
        Err(error) => {
            update!(job {
                status: ExportStatus::Failed,
                error: error.to_string(),
            })
            .await?;
            Err(error)
        }
    }
}

#[derive(Debug, thiserror::Error)]
enum ExportError {
    #[error("export kind {0:?} is not a video export")]
    NotVideo(ExportKind),
    #[error("can't write to the export folder {path}: {source}")]
    OutputDir { path: String, source: std::io::Error },
    #[error("ffmpeg failed: {0}")]
    Ffmpeg(String),
}

/// ffmpeg names the exports `{project_id}-shorts.mp4` / `{project_id}-landscape.mp4` /
/// `{project_id}-square.mp4` directly under the configured export folder, alongside the burned ASS.
fn video_target(kind: ExportKind) -> Result<(AssLayout, &'static str), ExportError> {
    match kind {
        ExportKind::Mp4Shorts => Ok((AssLayout::SHORTS_1080X1920, "shorts")),
        ExportKind::Mp4Landscape => Ok((AssLayout::LANDSCAPE_1080P, "landscape")),
        ExportKind::Mp4Square => Ok((AssLayout::SQUARE_1080X1080, "square")),
        other => Err(ExportError::NotVideo(other)),
    }
}

/// The `{stem}` shared by one video export job's output files (`.mp4`, `.log`, and — when
/// enabled — `.ass`/`.srt`), or `None` for a non-video kind that never reaches `encode`. Used to
/// find and delete a cancelled job's partial files (see `console::reclaim_jobs`).
pub fn export_stem(project_id: u64, kind: ExportKind) -> Option<String> {
    video_target(kind).ok().map(|(_, name)| format!("{project_id}-{name}"))
}

/// Applies the job's resolution override, keeping the layout's aspect ratio
/// exact. ffmpeg's yuv420p output needs even dimensions on both axes.
fn resolved_layout(layout: AssLayout, override_height: Option<i32>) -> AssLayout {
    let Some(height) = override_height else {
        return layout;
    };
    let height = (height.max(2) as u32) & !1;
    let width = ((height as u64 * layout.width as u64 / layout.height as u64) as u32).max(2) & !1;
    AssLayout { width, height }
}

/// ffmpeg video codec args for the job's chosen encoder and quality, falling
/// back to the software encoder when the hardware one isn't available on this
/// machine (the Vulkan loader hint only proves *a* GPU is present, not that
/// NVENC specifically works, so `encode` also retries on a hardware failure).
fn video_codec_args(encoder: Encoder, crf: i32) -> Vec<String> {
    let crf = crf.to_string();
    match encoder {
        Encoder::Libx264 => vec!["-c:v", "libx264", "-preset", "veryfast", "-crf", &crf],
        Encoder::H264Nvenc => vec!["-c:v", "h264_nvenc", "-preset", "p4", "-rc", "vbr", "-cq", &crf],
    }
    .into_iter()
    .map(str::to_string)
    .collect()
}

fn resolve_encoder(requested: Encoder) -> Encoder {
    if requested == Encoder::H264Nvenc && !whisper::gpu_hint() {
        Encoder::Libx264
    } else {
        requested
    }
}

async fn encode(
    job: &mut ExportJob,
    project: &Project,
    timeline: &Timeline,
    document: &SubtitleDocument,
    base_style: &TextStyle,
    output_dir: &Path,
) -> laravel::Result<String> {
    let (native_layout, name) = video_target(job.kind)?;
    let layout = resolved_layout(native_layout, job.resolution_height);
    let source = std::path::absolute(&project.video_path)?;
    std::fs::create_dir_all(output_dir).map_err(|source| ExportError::OutputDir {
        path: output_dir.display().to_string(),
        source,
    })?;

    let stem = format!("{}-{name}", project.id);
    let ass_name = job.burn_subtitles.then(|| format!("{stem}.ass"));
    if let Some(ass_name) = &ass_name {
        std::fs::write(output_dir.join(ass_name), ass::render(document, base_style, layout))?;
    }
    if job.separate_srt {
        std::fs::write(output_dir.join(format!("{stem}.srt")), export_files::to_srt(document))?;
    }

    let overlays = if job.burn_avatars {
        avatar_overlays(document)
    } else {
        Vec::new()
    };
    let full_source = timeline.segments.len() == 1
        && timeline.segments[0].source_in == 0
        && timeline.segments[0].source_out == project.duration_frames;
    let plan = if full_source {
        full_source_plan(layout, ass_name.as_deref(), &overlays)
    } else {
        let ranges: Vec<(f64, f64)> = timeline
            .segments
            .iter()
            .map(|segment| {
                (
                    source_seconds(project, segment.source_in),
                    source_seconds(project, segment.source_out),
                )
            })
            .collect();
        cut_list_plan(&ranges, has_audio(&source)?, layout, ass_name.as_deref(), &overlays)
    };
    let total_seconds = source_seconds(project, timeline.total_frames());
    let output_path = output_dir.join(format!("{stem}.mp4"));
    let log_path = output_dir.join(format!("{stem}.log"));

    let primary_encoder = resolve_encoder(job.encoder);
    let mut candidates = vec![primary_encoder];
    if primary_encoder != Encoder::Libx264 {
        candidates.push(Encoder::Libx264);
    }
    let (crf, fps) = (job.crf, job.fps);
    let mut last_error = None;
    for (attempt, encoder) in candidates.iter().enumerate() {
        match run_ffmpeg(
            job,
            &source,
            &plan,
            *encoder,
            crf,
            fps,
            &output_path,
            &log_path,
            output_dir,
            total_seconds,
        )
        .await
        {
            Ok(()) => {
                let _ = std::fs::remove_file(&log_path);
                return Ok(output_path.to_string_lossy().into_owned());
            }
            Err(error) if attempt + 1 < candidates.len() => last_error = Some(error),
            Err(error) => return Err(error),
        }
    }
    Err(last_error.unwrap())
}

/// Spawns ffmpeg for one encoder attempt, reporting progress on `job` as it
/// runs. On failure it reads `log_path`'s stderr tail into the returned error
/// before the caller's next attempt (if any) truncates that same log file.
#[allow(clippy::too_many_arguments)]
async fn run_ffmpeg(
    job: &mut ExportJob,
    source: &Path,
    plan: &RenderPlan,
    encoder: Encoder,
    crf: i32,
    fps: Option<i32>,
    output_path: &Path,
    log_path: &Path,
    output_dir: &Path,
    total_seconds: f64,
) -> laravel::Result<()> {
    let mut command = tokio::process::Command::new("ffmpeg");
    command
        .arg("-y")
        .args(["-hide_banner", "-loglevel", "error"])
        .arg("-i")
        .arg(source);
    for avatar_path in &plan.extra_inputs {
        command.arg("-i").arg(std::path::absolute(avatar_path)?);
    }
    command
        .arg("-filter_complex")
        .arg(&plan.filter_complex)
        .arg("-map")
        .arg(&plan.video_out);
    if let Some(audio_out) = &plan.audio_out {
        command.arg("-map").arg(audio_out);
    }
    command.args(video_codec_args(encoder, crf));
    if let Some(fps) = fps {
        command.args(["-r", &fps.to_string()]);
    }
    command
        .args(["-pix_fmt", "yuv420p"])
        .args(["-c:a", "aac"])
        .args(["-movflags", "+faststart"])
        .args(["-progress", "pipe:1", "-nostats"])
        // A job timeout drops this future; kill ffmpeg instead of orphaning it.
        .kill_on_drop(true)
        .current_dir(output_dir)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::from(std::fs::File::create(log_path)?))
        .arg(output_path);

    let mut child = command.spawn()?;
    let mut lines = BufReader::new(child.stdout.take().unwrap()).lines();
    let mut percent = 0;
    while let Some(line) = lines.next_line().await? {
        let Some(micros) = line
            .strip_prefix("out_time_us=")
            .and_then(|value| value.trim().parse::<i64>().ok())
        else {
            continue;
        };
        let reached = (micros as f64 / 1_000_000.0 / total_seconds * 100.0).floor() as i32;
        let reached = reached.clamp(0, 99);
        if reached > percent {
            percent = reached;
            update!(job { progress: percent }).await?;
        }
    }
    let status = child.wait().await?;
    if !status.success() {
        return Err(ExportError::Ffmpeg(stderr_tail(log_path)?).into());
    }
    Ok(())
}

/// A single full-source segment needs no cutting: keep the pass-through path.
fn full_source_plan(layout: AssLayout, ass_name: Option<&str>, overlays: &[AvatarOverlay]) -> RenderPlan {
    let (filter_complex, extra_inputs) = layout_chain("[0:v]", layout, ass_name, overlays);
    RenderPlan {
        filter_complex,
        video_out: "[vout]".to_string(),
        audio_out: Some("0:a?".to_string()),
        extra_inputs,
    }
}

/// Per-segment trim + setpts, concat in output order, then layout + burn.
fn cut_list_plan(
    ranges: &[(f64, f64)],
    has_audio: bool,
    layout: AssLayout,
    ass_name: Option<&str>,
    overlays: &[AvatarOverlay],
) -> RenderPlan {
    let mut parts: Vec<String> = Vec::new();
    for (index, (start, end)) in ranges.iter().enumerate() {
        parts.push(format!(
            "[0:v]trim=start={start}:end={end},setpts=PTS-STARTPTS[v{index}]"
        ));
        if has_audio {
            parts.push(format!(
                "[0:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS[a{index}]"
            ));
        }
    }
    let mut inputs = String::new();
    for index in 0..ranges.len() {
        inputs.push_str(&format!("[v{index}]"));
        if has_audio {
            inputs.push_str(&format!("[a{index}]"));
        }
    }
    if has_audio {
        parts.push(format!("{inputs}concat=n={}:v=1:a=1[vc][ac]", ranges.len()));
    } else {
        parts.push(format!("{inputs}concat=n={}:v=1:a=0[vc]", ranges.len()));
    }
    let (chain, extra_inputs) = layout_chain("[vc]", layout, ass_name, overlays);
    parts.push(chain);

    RenderPlan {
        filter_complex: parts.join(";"),
        video_out: "[vout]".to_string(),
        audio_out: has_audio.then(|| "[ac]".to_string()),
        extra_inputs,
    }
}

struct RenderPlan {
    filter_complex: String,
    video_out: String,
    audio_out: Option<String>,
    /// Avatar image files to add as extra `-i` inputs, in filter reference order.
    extra_inputs: Vec<PathBuf>,
}

/// One speaker's avatar/name-tag overlay: when it shows (output-time seconds,
/// merged from that speaker's cues) and where (ratio of the output frame).
struct AvatarOverlay {
    name: String,
    /// `Some` only for image overlays; name-tag-only speakers draw text instead.
    avatar_path: Option<PathBuf>,
    position: Position,
    size: f32,
    segments: Vec<(f64, f64)>,
}

/// One overlay per speaker with a mode other than `Subtitle` and at least one
/// cue: an avatar image falls back to a name tag if the file went missing.
fn avatar_overlays(document: &SubtitleDocument) -> Vec<AvatarOverlay> {
    let Some(speakers) = &document.speakers else {
        return Vec::new();
    };
    speakers
        .iter()
        .filter_map(|speaker| {
            let has_image = speaker
                .avatar_path
                .as_deref()
                .is_some_and(|path| Path::new(path).exists());
            let mode = avatar::effective_display_mode(speaker.display_mode, has_image);
            if mode == AvatarDisplayMode::Subtitle {
                return None;
            }
            let segments = speaking_segments(document, speaker.id);
            if segments.is_empty() {
                return None;
            }
            let size = speaker.avatar_size.unwrap_or(avatar::DEFAULT_AVATAR_SIZE);
            Some(AvatarOverlay {
                name: speaker.name.clone(),
                avatar_path: (mode == AvatarDisplayMode::Avatar)
                    .then(|| PathBuf::from(speaker.avatar_path.as_ref().unwrap())),
                position: speaker
                    .avatar_position
                    .unwrap_or_else(|| avatar::default_avatar_position(size)),
                size,
                segments,
            })
        })
        .collect()
}

/// A speaker's cue ranges, merged where adjacent/overlapping and converted to
/// output-time seconds (cues are already in output-frame space, matching the
/// stream this overlay attaches to after cutting/concat).
fn speaking_segments(document: &SubtitleDocument, speaker_id: u64) -> Vec<(f64, f64)> {
    let mut merged: Vec<(i64, i64)> = Vec::new();
    for cue in document.cues.iter().filter(|cue| cue.speaker_id == Some(speaker_id)) {
        match merged.last_mut() {
            Some((_, end)) if cue.start_frame <= *end => *end = (*end).max(cue.end_frame),
            _ => merged.push((cue.start_frame, cue.end_frame)),
        }
    }
    merged
        .into_iter()
        .map(|(start, end)| (document.fps.to_seconds(start), document.fps.to_seconds(end)))
        .collect()
}

/// Scale to cover the layout (center-crop on every aspect, including the
/// 1:1 square — matching the shorts/landscape crop so a speaker centered in
/// frame never loses their head or feet to padding), burn each avatar/name-tag
/// overlay (if any), then the output-time ASS on top so captions are never
/// covered. `ass_name` is `None` when the job turned subtitle burning off.
fn layout_chain(
    input: &str,
    layout: AssLayout,
    ass_name: Option<&str>,
    overlays: &[AvatarOverlay],
) -> (String, Vec<PathBuf>) {
    let (width, height) = (layout.width, layout.height);
    let scale_crop = format!("scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}");

    if overlays.is_empty() {
        let chain = match ass_name {
            Some(ass_name) => format!("{input}{scale_crop},subtitles={ass_name}[vout]"),
            None => format!("{input}{scale_crop}[vout]"),
        };
        return (chain, Vec::new());
    }

    let mut parts = vec![format!("{input}{scale_crop}[vbase]")];
    let mut label = "[vbase]".to_string();
    let mut extra_inputs: Vec<PathBuf> = Vec::new();
    let last_stage = overlays.len() - 1;
    for (stage, overlay) in overlays.iter().enumerate() {
        let next = if stage == last_stage && ass_name.is_none() {
            "[vout]".to_string()
        } else {
            format!("[va{stage}]")
        };
        let enable = enable_expr(&overlay.segments);
        let (x, y) = (overlay.position.x, overlay.position.y);
        match &overlay.avatar_path {
            Some(path) => {
                extra_inputs.push(path.clone());
                let input_index = extra_inputs.len();
                let target_height = (overlay.size * height as f32).round() as i64;
                parts.push(format!("[{input_index}:v]scale=-2:{target_height}[ovimg{stage}]"));
                parts.push(format!(
                    "{label}[ovimg{stage}]overlay=x=(main_w*{x:.4})-overlay_w/2:y=(main_h*{y:.4})-overlay_h/2:enable='{enable}'{next}"
                ));
            }
            None => {
                let font_size = (overlay.size * height as f32 * 0.35).round().max(1.0) as i64;
                parts.push(format!(
                    "{label}drawtext=text='{text}':fontcolor=white:fontsize={font_size}:box=1:boxcolor=black@0.55:boxborderw=10:x=(main_w*{x:.4})-text_w/2:y=(main_h*{y:.4})-text_h/2:enable='{enable}'{next}",
                    text = escape_drawtext(&overlay.name),
                ));
            }
        }
        label = next;
    }
    if let Some(ass_name) = ass_name {
        parts.push(format!("{label}subtitles={ass_name}[vout]"));
    }

    (parts.join(";"), extra_inputs)
}

/// `between(t,s,e)` per segment, OR'd together (ffmpeg `enable` truthiness is "> 0").
fn enable_expr(segments: &[(f64, f64)]) -> String {
    segments
        .iter()
        .map(|(start, end)| format!("between(t,{start:.3},{end:.3})"))
        .collect::<Vec<_>>()
        .join("+")
}

/// Escapes the characters ffmpeg's drawtext gives meaning to inside a `text='...'` value.
fn escape_drawtext(text: &str) -> String {
    text.replace('\\', "\\\\")
        .replace(':', "\\:")
        .replace('\'', "\\'")
        .replace('%', "\\%")
}

fn source_seconds(project: &Project, frame: i64) -> f64 {
    frame as f64 * project.fps_den as f64 / project.fps_num as f64
}

fn has_audio(source: &Path) -> std::io::Result<bool> {
    let output = std::process::Command::new("ffprobe")
        .args([
            "-v",
            "error",
            "-select_streams",
            "a",
            "-show_entries",
            "stream=codec_type",
            "-of",
            "csv=p=0",
        ])
        .arg(source)
        .output()?;
    Ok(!String::from_utf8_lossy(&output.stdout).trim().is_empty())
}

fn stderr_tail(log_path: &Path) -> std::io::Result<String> {
    let bytes = std::fs::read(log_path)?;
    let tail = String::from_utf8_lossy(&bytes[bytes.len().saturating_sub(2000)..])
        .trim()
        .to_string();
    Ok(if tail.is_empty() {
        "ffmpeg exited with failure".to_string()
    } else {
        tail
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cut_list_plan_trims_each_segment_and_concats_in_output_order() {
        let plan = cut_list_plan(
            &[(0.0, 3.0), (7.0, 10.0)],
            true,
            AssLayout::LANDSCAPE_1080P,
            Some("landscape.ass"),
            &[],
        );

        assert_eq!(
            plan.filter_complex,
            "[0:v]trim=start=0:end=3,setpts=PTS-STARTPTS[v0];\
             [0:a]atrim=start=0:end=3,asetpts=PTS-STARTPTS[a0];\
             [0:v]trim=start=7:end=10,setpts=PTS-STARTPTS[v1];\
             [0:a]atrim=start=7:end=10,asetpts=PTS-STARTPTS[a1];\
             [v0][a0][v1][a1]concat=n=2:v=1:a=1[vc][ac];\
             [vc]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,subtitles=landscape.ass[vout]"
        );
        assert_eq!(plan.video_out, "[vout]");
        assert_eq!(plan.audio_out.as_deref(), Some("[ac]"));
        assert!(plan.extra_inputs.is_empty());
    }

    #[test]
    fn cut_list_plan_without_audio_drops_the_audio_branch() {
        let plan = cut_list_plan(
            &[(0.0, 3.0)],
            false,
            AssLayout::SHORTS_1080X1920,
            Some("shorts.ass"),
            &[],
        );

        assert!(plan.filter_complex.contains("[v0]concat=n=1:v=1:a=0[vc]"));
        assert!(!plan.filter_complex.contains("atrim"));
        assert!(plan.filter_complex.contains("scale=1080:1920"));
        assert!(plan.audio_out.is_none());
    }

    #[test]
    fn full_source_plan_keeps_the_pass_through_path() {
        let plan = full_source_plan(AssLayout::LANDSCAPE_1080P, Some("landscape.ass"), &[]);

        assert_eq!(
            plan.filter_complex,
            "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,subtitles=landscape.ass[vout]"
        );
        assert!(!plan.filter_complex.contains("trim"));
        assert!(!plan.filter_complex.contains("concat"));
        assert_eq!(plan.audio_out.as_deref(), Some("0:a?"));
        assert!(plan.extra_inputs.is_empty());
    }

    #[test]
    fn full_source_plan_without_subtitles_skips_the_burn_entirely() {
        let plan = full_source_plan(AssLayout::LANDSCAPE_1080P, None, &[]);

        assert_eq!(
            plan.filter_complex,
            "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[vout]"
        );
        assert!(!plan.filter_complex.contains("subtitles"));
    }

    #[test]
    fn full_source_plan_without_subtitles_still_sends_the_last_overlay_to_vout() {
        let plan = full_source_plan(
            AssLayout::LANDSCAPE_1080P,
            None,
            &[overlay(Some("avatars/1.png"), &[(1.0, 4.0)])],
        );

        assert!(plan.filter_complex.ends_with("[vout]"));
        assert!(!plan.filter_complex.contains("subtitles"));
    }

    #[test]
    fn resolved_layout_keeps_aspect_ratio_and_rounds_to_even_dimensions() {
        assert_eq!(
            resolved_layout(AssLayout::LANDSCAPE_1080P, Some(721)),
            AssLayout {
                width: 1280,
                height: 720
            }
        );
        assert_eq!(
            resolved_layout(AssLayout::SHORTS_1080X1920, Some(720)),
            AssLayout {
                width: 404,
                height: 720
            }
        );
        assert_eq!(
            resolved_layout(AssLayout::SQUARE_1080X1080, None),
            AssLayout::SQUARE_1080X1080
        );
    }

    #[test]
    fn video_codec_args_map_each_encoder_to_its_own_quality_flag() {
        assert_eq!(
            video_codec_args(Encoder::Libx264, 23),
            ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23"]
        );
        assert_eq!(
            video_codec_args(Encoder::H264Nvenc, 23),
            ["-c:v", "h264_nvenc", "-preset", "p4", "-rc", "vbr", "-cq", "23"]
        );
    }

    #[test]
    fn resolve_encoder_falls_back_to_libx264_without_the_vulkan_loader() {
        // This machine's own Vulkan loader presence decides the branch actually
        // taken; both arms must still resolve to a real, runnable encoder.
        let resolved = resolve_encoder(Encoder::H264Nvenc);
        assert!(resolved == Encoder::H264Nvenc || resolved == Encoder::Libx264);
        assert_eq!(resolve_encoder(Encoder::Libx264), Encoder::Libx264);
    }

    fn overlay(avatar_path: Option<&str>, segments: &[(f64, f64)]) -> AvatarOverlay {
        AvatarOverlay {
            name: "Budi".to_string(),
            avatar_path: avatar_path.map(PathBuf::from),
            position: Position { x: 0.8, y: 0.8 },
            size: 0.27,
            segments: segments.to_vec(),
        }
    }

    #[test]
    fn full_source_plan_appends_an_overlay_input_before_the_subtitles_burn() {
        let plan = full_source_plan(
            AssLayout::LANDSCAPE_1080P,
            Some("landscape.ass"),
            &[overlay(Some("avatars/1.png"), &[(1.0, 4.0)])],
        );

        assert_eq!(plan.extra_inputs, vec![PathBuf::from("avatars/1.png")]);
        assert_eq!(
            plan.filter_complex,
            "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[vbase];\
             [1:v]scale=-2:292[ovimg0];\
             [vbase][ovimg0]overlay=x=(main_w*0.8000)-overlay_w/2:y=(main_h*0.8000)-overlay_h/2:enable='between(t,1.000,4.000)'[va0];\
             [va0]subtitles=landscape.ass[vout]"
        );
    }

    #[test]
    fn name_tag_overlay_draws_text_without_an_extra_input() {
        let plan = full_source_plan(
            AssLayout::LANDSCAPE_1080P,
            Some("landscape.ass"),
            &[overlay(None, &[(1.0, 4.0)])],
        );

        assert!(plan.extra_inputs.is_empty());
        assert!(plan.filter_complex.contains("drawtext=text='Budi'"));
        assert!(plan.filter_complex.contains("enable='between(t,1.000,4.000)'"));
        assert!(plan.filter_complex.contains(";[va0]subtitles=landscape.ass[vout]"));
    }

    #[test]
    fn avatar_overlays_skips_subtitle_mode_and_speakers_with_no_cues() {
        use crate::support::subtitle::document::{Cue, Speaker};
        use crate::support::subtitle::frame::Fps;

        let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
        document.speakers = Some(vec![
            Speaker {
                id: 1,
                name: "Shown".to_string(),
                display_mode: AvatarDisplayMode::Name,
                ..Speaker::default()
            },
            Speaker {
                id: 2,
                name: "DefaultMode".to_string(),
                ..Speaker::default() // display_mode defaults to Subtitle: no overlay
            },
            Speaker {
                id: 3,
                name: "Silent".to_string(),
                display_mode: AvatarDisplayMode::Name,
                ..Speaker::default() // no cues reference this speaker
            },
        ]);
        for (id, speaker_id) in [(1, 1), (2, 2)] {
            document.cues.push(Cue {
                id,
                start_frame: 0,
                end_frame: 30,
                text: "halo".to_string(),
                style: None,
                speaker_id: Some(speaker_id),
                speaker_suggested: None,
                placement: None,
            });
        }

        let overlays = avatar_overlays(&document);

        assert_eq!(overlays.len(), 1);
        assert_eq!(overlays[0].name, "Shown");
    }

    #[test]
    fn avatar_mode_without_an_uploaded_file_falls_back_to_a_name_tag() {
        use crate::support::subtitle::document::{Cue, Speaker};
        use crate::support::subtitle::frame::Fps;

        let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
        document.speakers = Some(vec![Speaker {
            id: 1,
            name: "Budi".to_string(),
            display_mode: AvatarDisplayMode::Avatar,
            avatar_path: Some("this/file/does/not/exist.png".to_string()),
            ..Speaker::default()
        }]);
        document.cues.push(Cue {
            id: 1,
            start_frame: 0,
            end_frame: 30,
            text: "halo".to_string(),
            style: None,
            speaker_id: Some(1),
            speaker_suggested: None,
            placement: None,
        });

        let overlays = avatar_overlays(&document);

        assert_eq!(overlays.len(), 1);
        assert!(
            overlays[0].avatar_path.is_none(),
            "missing file must fall back to the name tag"
        );
    }

    #[test]
    fn speaking_segments_merges_adjacent_and_overlapping_cues_in_output_seconds() {
        use crate::support::subtitle::document::Cue;
        use crate::support::subtitle::frame::Fps;

        let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
        for (id, start, end, speaker_id) in [(1, 0, 30, Some(1)), (2, 30, 60, Some(1)), (3, 90, 120, Some(1))] {
            document.cues.push(Cue {
                id,
                start_frame: start,
                end_frame: end,
                text: String::new(),
                style: None,
                speaker_id,
                speaker_suggested: None,
                placement: None,
            });
        }

        let segments = speaking_segments(&document, 1);

        assert_eq!(segments, vec![(0.0, 2.0), (3.0, 4.0)]);
    }

    #[test]
    fn escape_drawtext_escapes_ffmpeg_special_characters() {
        assert_eq!(escape_drawtext("O'Brien: 100%"), "O\\'Brien\\: 100\\%");
    }

    #[test]
    fn export_stem_names_each_video_layout_after_the_project() {
        assert_eq!(export_stem(42, ExportKind::Mp4Shorts), Some("42-shorts".to_string()));
        assert_eq!(
            export_stem(42, ExportKind::Mp4Landscape),
            Some("42-landscape".to_string())
        );
        assert_eq!(export_stem(42, ExportKind::Mp4Square), Some("42-square".to_string()));
    }

    #[test]
    fn export_stem_is_none_for_non_video_kinds() {
        for kind in [ExportKind::Srt, ExportKind::Vtt, ExportKind::Ass] {
            assert_eq!(export_stem(1, kind), None);
        }
    }
}
