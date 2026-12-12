use std::path::Path;

use laravel::model::update;
use tokio::io::{AsyncBufReadExt, BufReader};

use crate::models::{ExportJob, ExportKind, ExportStatus, Project};
use crate::support::subtitle::ass::{self, AssLayout};
use crate::support::subtitle::document::SubtitleDocument;
use crate::support::subtitle::style::TextStyle;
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

/// ffmpeg names the exports `{project_id}-shorts.mp4` / `{project_id}-landscape.mp4`
/// directly under the configured export folder, alongside the burned ASS.
fn video_target(kind: ExportKind) -> Result<(AssLayout, &'static str), ExportError> {
    match kind {
        ExportKind::Mp4Shorts => Ok((AssLayout::SHORTS_1080X1920, "shorts")),
        ExportKind::Mp4Landscape => Ok((AssLayout::LANDSCAPE_1080P, "landscape")),
        other => Err(ExportError::NotVideo(other)),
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
    let (layout, name) = video_target(job.kind)?;
    let source = std::path::absolute(&project.video_path)?;
    std::fs::create_dir_all(output_dir).map_err(|source| ExportError::OutputDir {
        path: output_dir.display().to_string(),
        source,
    })?;

    let stem = format!("{}-{name}", project.id);
    let ass_name = format!("{stem}.ass");
    std::fs::write(output_dir.join(&ass_name), ass::render(document, base_style, layout))?;

    let full_source = timeline.segments.len() == 1
        && timeline.segments[0].source_in == 0
        && timeline.segments[0].source_out == project.duration_frames;
    let plan = if full_source {
        full_source_plan(layout, &ass_name)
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
        cut_list_plan(&ranges, has_audio(&source)?, layout, &ass_name)
    };
    let total_seconds = source_seconds(project, timeline.total_frames());

    let output_path = output_dir.join(format!("{stem}.mp4"));
    let log_path = output_dir.join(format!("{stem}.log"));
    let mut command = tokio::process::Command::new("ffmpeg");
    command
        .arg("-y")
        .args(["-hide_banner", "-loglevel", "error"])
        .arg("-i")
        .arg(&source)
        .arg("-filter_complex")
        .arg(&plan.filter_complex)
        .arg("-map")
        .arg(&plan.video_out);
    if let Some(audio_out) = &plan.audio_out {
        command.arg("-map").arg(audio_out);
    }
    command
        .args([
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
        ])
        .args(["-c:a", "aac"])
        .args(["-movflags", "+faststart"])
        .args(["-progress", "pipe:1", "-nostats"])
        // A job timeout drops this future; kill ffmpeg instead of orphaning it.
        .kill_on_drop(true)
        .current_dir(output_dir)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::from(std::fs::File::create(&log_path)?))
        .arg(&output_path);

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
        return Err(ExportError::Ffmpeg(stderr_tail(&log_path)?).into());
    }
    let _ = std::fs::remove_file(&log_path);
    Ok(output_path.to_string_lossy().into_owned())
}

/// A single full-source segment needs no cutting: keep the pass-through path.
fn full_source_plan(layout: AssLayout, ass_name: &str) -> RenderPlan {
    RenderPlan {
        filter_complex: layout_chain("[0:v]", layout, ass_name),
        video_out: "[vout]".to_string(),
        audio_out: Some("0:a?".to_string()),
    }
}

/// Per-segment trim + setpts, concat in output order, then layout + burn.
fn cut_list_plan(ranges: &[(f64, f64)], has_audio: bool, layout: AssLayout, ass_name: &str) -> RenderPlan {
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
    parts.push(layout_chain("[vc]", layout, ass_name));

    RenderPlan {
        filter_complex: parts.join(";"),
        video_out: "[vout]".to_string(),
        audio_out: has_audio.then(|| "[ac]".to_string()),
    }
}

struct RenderPlan {
    filter_complex: String,
    video_out: String,
    audio_out: Option<String>,
}

/// Scale to cover the layout, center-crop, then burn the output-time ASS.
fn layout_chain(input: &str, layout: AssLayout, ass_name: &str) -> String {
    format!(
        "{input}scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},subtitles={ass_name}[vout]",
        width = layout.width,
        height = layout.height,
    )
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
            "landscape.ass",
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
    }

    #[test]
    fn cut_list_plan_without_audio_drops_the_audio_branch() {
        let plan = cut_list_plan(&[(0.0, 3.0)], false, AssLayout::SHORTS_1080X1920, "shorts.ass");

        assert!(plan.filter_complex.contains("[v0]concat=n=1:v=1:a=0[vc]"));
        assert!(!plan.filter_complex.contains("atrim"));
        assert!(plan.filter_complex.contains("scale=1080:1920"));
        assert!(plan.audio_out.is_none());
    }

    #[test]
    fn full_source_plan_keeps_the_pass_through_path() {
        let plan = full_source_plan(AssLayout::LANDSCAPE_1080P, "landscape.ass");

        assert_eq!(
            plan.filter_complex,
            "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,subtitles=landscape.ass[vout]"
        );
        assert!(!plan.filter_complex.contains("trim"));
        assert!(!plan.filter_complex.contains("concat"));
        assert_eq!(plan.audio_out.as_deref(), Some("0:a?"));
    }
}
