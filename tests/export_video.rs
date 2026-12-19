use std::path::{Path, PathBuf};
use std::process::Command;

use app::models::{Encoder, ExportJob, ExportKind, ExportStatus, Project};
use app::services::export_video;
use app::support::subtitle::document::SubtitleDocument;
use app::support::subtitle::frame::Fps;
use app::support::subtitle::style::{CueStyle, Effect, Rgba, TextStyle, Transition, TransitionKind};
use app::support::timeline::{Segment, Timeline};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;

// `export_video::run` writes straight to its given `output_dir` on the real
// disk (ffmpeg needs a real path), bypassing the storage facade, so a
// project id shared with any other test (in this binary, in
// `project_export_jobs.rs`, or in another `cargo test` process) would clobber
// that test's output. Give every project here an id no other process would
// pick: wall-clock ms is already unique across concurrent processes almost
// always, and the counter breaks ties. Each test also gets its own
// `output_dir` under the OS temp dir, so exports never touch the real
// configured export folder or collide with each other.
fn unique_id() -> u64 {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let millis = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64;
    millis * 1000 + COUNTER.fetch_add(1, Ordering::Relaxed)
}

fn output_dir() -> PathBuf {
    std::env::temp_dir().join(format!("syv_export_video_test_{}", unique_id()))
}

#[laravel::test]
async fn cut_list_export_trims_concatenates_and_burns_subtitles_at_output_time(
    _app: Application,
) -> laravel::Result<()> {
    let source = fixture_mp4("syv_cut_export.mp4", "color=c=black:size=640x360:rate=30:duration=10");
    let project = project_with_source(&source, 300).await?;
    // Cut list [0-3s, 7-10s] -> 6s output.
    let timeline = Timeline::from_segments(vec![
        Segment {
            id: 1,
            source_in: 0,
            source_out: 90,
        },
        Segment {
            id: 2,
            source_in: 210,
            source_out: 300,
        },
    ])
    .unwrap();
    let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
    // Output-time cue 4.0-5.0s: only inside the 3-6s output stretch that
    // comes from source 7-10s, so burning it at source time would misplace it.
    document.add_cue(120, 150, "momen output").unwrap();
    let style = TextStyle::default();

    let output_dir = output_dir();
    let outputs = [
        (ExportKind::Mp4Shorts, "shorts", 1080, 1920),
        (ExportKind::Mp4Landscape, "landscape", 1920, 1080),
    ];
    for (kind, name, width, height) in outputs {
        let mut job = create!(ExportJob::factory() { project: &project, kind }).await?;
        export_video::run(&mut job, &project, &timeline, &document, &style, &output_dir).await?;

        let job = ExportJob::find_or_fail(job.id).await?;
        assert_eq!(job.status, ExportStatus::Done);
        assert_eq!(job.progress, 100);
        let output = job.output_path.unwrap();
        assert!(Path::new(&output).exists(), "output missing: {output}");
        assert!(output.ends_with(&format!("{}-{name}.mp4", project.id)));

        let (duration, probed_width, probed_height) = probe(&output);
        assert!(
            (duration - 6.0).abs() < 0.25,
            "cut output should run ~6s, got {duration}s"
        );
        assert_eq!((probed_width, probed_height), (width, height));

        assert!(
            lower_third_brightest(&output, 4.5) > 20.0,
            "output-time cue must be burned at 4.5s"
        );
        assert!(
            lower_third_brightest(&output, 1.5) < 5.0,
            "cue must not appear at its source-time position (1.5s)"
        );
        assert!(lower_third_brightest(&output, 2.5) < 5.0, "no burn outside the cue");
    }
    Ok(())
}

#[laravel::test]
async fn an_untouched_project_exports_the_whole_source(_app: Application) -> laravel::Result<()> {
    let source = fixture_mp4("syv_full_export.mp4", "color=c=black:size=640x360:rate=30:duration=10");
    let project = project_with_source(&source, 300).await?;
    let timeline = Timeline::default_from(300).unwrap();
    let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
    let cue_id = document.add_cue(30, 60, "halo").unwrap();
    document
        .set_style(
            cue_id,
            Some(CueStyle {
                primary_color: Some(Rgba {
                    red: 255,
                    green: 0,
                    blue: 0,
                    alpha: 255,
                }),
                effects: Some(vec![Effect::FadeIn { ms: 200 }, Effect::Glow { strength: 1.5 }]),
                ..CueStyle::default()
            }),
        )
        .unwrap();

    let mut job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    export_video::run(
        &mut job,
        &project,
        &timeline,
        &document,
        &TextStyle::default(),
        &output_dir(),
    )
    .await?;

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Done);
    assert_eq!(job.progress, 100);
    let output = job.output_path.unwrap();
    let (duration, width, height) = probe(&output);
    assert!(
        (duration - 10.0).abs() < 0.25,
        "full export should run ~10s, got {duration}s"
    );
    assert_eq!((width, height), (1920, 1080));

    // The styled cue must reach the ASS ffmpeg actually burns.
    let burned = std::fs::read_to_string(
        Path::new(&output)
            .parent()
            .unwrap()
            .join(format!("{}-landscape.ass", project.id)),
    )
    .unwrap();
    assert!(
        burned.contains("Style: S0,Arial,48,&H000000FF"),
        "red cue style missing:\n{burned}"
    );
    assert!(
        burned.contains("{\\fad(200,0)\\blur1.5}halo"),
        "effect tags missing:\n{burned}"
    );
    Ok(())
}

#[laravel::test]
async fn a_failed_encode_marks_the_job_failed_with_the_stderr_tail(_app: Application) -> laravel::Result<()> {
    let source = std::env::temp_dir().join(format!("syv_broken_export_{}.mp4", unique_id()));
    std::fs::write(&source, b"not a video").unwrap();
    let project = project_with_source(&source, 300).await?;
    let timeline = Timeline::default_from(300).unwrap();

    let mut job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Shorts }).await?;
    let error = export_video::run(
        &mut job,
        &project,
        &timeline,
        &SubtitleDocument::new(Fps::integer(30).unwrap()),
        &TextStyle::default(),
        &output_dir(),
    )
    .await
    .unwrap_err();
    assert!(error.to_string().contains("ffmpeg failed"));

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Failed);
    assert!(!job.error.unwrap().trim().is_empty(), "stderr tail expected");
    Ok(())
}

#[laravel::test]
async fn an_unwritable_export_folder_fails_the_job_with_the_attempted_path(_app: Application) -> laravel::Result<()> {
    let source = fixture_mp4(
        "syv_blocked_export.mp4",
        "color=c=black:size=640x360:rate=30:duration=1",
    );
    let project = project_with_source(&source, 30).await?;
    let timeline = Timeline::default_from(30).unwrap();

    // A plain file in the way: `create_dir_all` can't turn it into a folder.
    let blocked_file = std::env::temp_dir().join(format!("syv_blocked_{}", unique_id()));
    std::fs::write(&blocked_file, b"not a directory").unwrap();
    let blocked_dir = blocked_file.join("exports");

    let mut job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Shorts }).await?;
    let error = export_video::run(
        &mut job,
        &project,
        &timeline,
        &SubtitleDocument::new(Fps::integer(30).unwrap()),
        &TextStyle::default(),
        &blocked_dir,
    )
    .await
    .unwrap_err();
    assert!(
        error.to_string().contains(&blocked_dir.display().to_string()),
        "error should name the folder it tried to write to: {error}"
    );

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Failed);
    assert!(job.error.unwrap().contains(&blocked_dir.display().to_string()));
    Ok(())
}

#[laravel::test]
async fn fade_and_wipe_transitions_burn_in_progressively(_app: Application) -> laravel::Result<()> {
    let source = fixture_mp4("syv_transitions.mp4", "color=c=black:size=640x360:rate=30:duration=10");
    let project = project_with_source(&source, 300).await?;
    let timeline = Timeline::default_from(300).unwrap();
    let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());

    let fade_id = document.add_cue(30, 90, "momen fade").unwrap();
    document
        .set_style(
            fade_id,
            Some(CueStyle {
                in_transition: Some(Transition {
                    kind: TransitionKind::Fade,
                    duration_frames: 10,
                }),
                ..CueStyle::default()
            }),
        )
        .unwrap();
    let wipe_id = document.add_cue(150, 210, "momen wipe").unwrap();
    document
        .set_style(
            wipe_id,
            Some(CueStyle {
                in_transition: Some(Transition {
                    kind: TransitionKind::WipeLeft,
                    duration_frames: 10,
                }),
                ..CueStyle::default()
            }),
        )
        .unwrap();

    let mut job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    export_video::run(
        &mut job,
        &project,
        &timeline,
        &document,
        &TextStyle::default(),
        &output_dir(),
    )
    .await?;
    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Done);
    let output = job.output_path.unwrap();

    // The transition tags must reach the ASS ffmpeg actually burns.
    let burned = std::fs::read_to_string(
        Path::new(&output)
            .parent()
            .unwrap()
            .join(format!("{}-landscape.ass", project.id)),
    )
    .unwrap();
    assert!(
        burned.contains("{\\fad(333,0)}momen fade"),
        "fade transition missing:\n{burned}"
    );
    assert!(burned.contains("\\clip(0,0,384,1080)"), "wipe sweep missing:\n{burned}");

    // Fade: dim at the ramp start (1.05s), fully visible by 2.0s.
    let fade_early = lower_third_sum(&output, 1.05);
    let fade_full = lower_third_sum(&output, 2.0);
    assert!(
        fade_full > 50.0,
        "fade cue must be fully visible at 2.0s, got {fade_full}"
    );
    assert!(
        fade_early < fade_full / 2.0,
        "fade ramp must dim the first frames: {fade_early} vs {fade_full}"
    );

    // Wipe: clipped away at the sweep start (5.1s), fully visible by 6.0s.
    let wipe_early = lower_third_sum(&output, 5.10);
    let wipe_full = lower_third_sum(&output, 6.0);
    assert!(
        wipe_full > 50.0,
        "wipe cue must be fully visible at 6.0s, got {wipe_full}"
    );
    assert!(
        wipe_early < wipe_full / 4.0,
        "wipe sweep must clip the first frames: {wipe_early} vs {wipe_full}"
    );
    Ok(())
}

#[laravel::test]
async fn square_layout_with_custom_fps_resolution_and_quality_produces_the_requested_output(
    _app: Application,
) -> laravel::Result<()> {
    let source = fixture_mp4("syv_square_export.mp4", "color=c=black:size=640x360:rate=30:duration=2");
    let project = project_with_source(&source, 60).await?;
    let timeline = Timeline::default_from(60).unwrap();
    let document = SubtitleDocument::new(Fps::integer(30).unwrap());

    let mut job = create!(ExportJob::factory() {
        project: &project,
        kind: ExportKind::Mp4Square,
        resolution_height: Some(720),
        fps: Some(24),
        encoder: Encoder::Libx264,
        crf: 30,
    })
    .await?;
    export_video::run(
        &mut job,
        &project,
        &timeline,
        &document,
        &TextStyle::default(),
        &output_dir(),
    )
    .await?;

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Done);
    let output = job.output_path.unwrap();
    assert!(output.ends_with(&format!("{}-square.mp4", project.id)));

    let (duration, width, height) = probe(&output);
    assert_eq!(
        (width, height),
        (720, 720),
        "square layout must stay 1:1 at the overridden height"
    );
    assert!(
        (duration - 2.0).abs() < 0.25,
        "output should match the 2s source, got {duration}s"
    );
    let (codec, fps, bitrate) = probe_codec_fps_and_bitrate(&output);
    assert_eq!(codec, "h264");
    assert!((fps - 24.0).abs() < 0.01, "expected 24fps, got {fps}");
    // crf 30 is a much lower-quality target than the suite's other crf-20
    // exports (same 2s black source), so this is a real quality signal, not
    // an exact bitrate match (CRF doesn't guarantee one).
    assert!(
        bitrate < 400_000.0,
        "crf 30 should produce a noticeably low bitrate, got {bitrate}"
    );
    Ok(())
}

#[laravel::test]
async fn burn_subtitles_off_skips_the_ass_file_and_separate_srt_writes_one_alongside(
    _app: Application,
) -> laravel::Result<()> {
    let source = fixture_mp4(
        "syv_burn_flags_export.mp4",
        "color=c=black:size=640x360:rate=30:duration=1",
    );
    let project = project_with_source(&source, 30).await?;
    let timeline = Timeline::default_from(30).unwrap();
    let mut document = SubtitleDocument::new(Fps::integer(30).unwrap());
    document.add_cue(0, 30, "tidak dibakar").unwrap();

    let output_dir = output_dir();
    let mut job = create!(ExportJob::factory() {
        project: &project,
        kind: ExportKind::Mp4Landscape,
        burn_subtitles: false,
        burn_avatars: false,
        separate_srt: true,
    })
    .await?;
    export_video::run(
        &mut job,
        &project,
        &timeline,
        &document,
        &TextStyle::default(),
        &output_dir,
    )
    .await?;

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Done);
    assert!(
        !output_dir.join(format!("{}-landscape.ass", project.id)).exists(),
        "no .ass should be written when subtitle burning is off"
    );
    let srt = std::fs::read_to_string(output_dir.join(format!("{}-landscape.srt", project.id)))
        .expect("separate_srt must write an .srt file alongside the export");
    assert!(srt.contains("tidak dibakar"));
    Ok(())
}

async fn project_with_source(source: &Path, duration_frames: i64) -> laravel::Result<Project> {
    create!(Project {
        id: unique_id(),
        name: "Export Fixture",
        video_path: source.to_string_lossy(),
        fps_num: 30,
        fps_den: 1,
        width: 640,
        height: 360,
        duration_frames,
    })
    .await
}

/// Tiny real mp4 generated with ffmpeg so exports run against actual video bytes.
fn fixture_mp4(name: &str, lavfi: &str) -> PathBuf {
    let path = std::env::temp_dir().join(format!("{}_{name}", unique_id()));
    let output = Command::new("ffmpeg")
        .args(["-y", "-f", "lavfi", "-i", lavfi, "-pix_fmt", "yuv420p"])
        .arg(&path)
        .output()
        .expect("ffmpeg must be installed to generate the test fixture");
    assert!(
        output.status.success(),
        "ffmpeg failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    path
}

fn probe(path: &str) -> (f64, u64, u64) {
    let output = Command::new("ffprobe")
        .args(["-v", "quiet", "-print_format", "json", "-show_streams", "-show_format"])
        .arg(path)
        .output()
        .expect("ffprobe must be installed to probe exports");
    assert!(output.status.success(), "ffprobe failed for {path}");
    let data: Value = serde_json::from_slice(&output.stdout).unwrap();
    let duration = data["format"]["duration"].as_str().unwrap().parse::<f64>().unwrap();
    let stream = data["streams"]
        .as_array()
        .unwrap()
        .iter()
        .find(|stream| stream["codec_type"] == "video")
        .unwrap();
    (
        duration,
        stream["width"].as_u64().unwrap(),
        stream["height"].as_u64().unwrap(),
    )
}

fn probe_codec_fps_and_bitrate(path: &str) -> (String, f64, f64) {
    let output = Command::new("ffprobe")
        .args(["-v", "quiet", "-print_format", "json", "-show_streams", "-show_format"])
        .arg(path)
        .output()
        .expect("ffprobe must be installed to probe exports");
    assert!(output.status.success(), "ffprobe failed for {path}");
    let data: Value = serde_json::from_slice(&output.stdout).unwrap();
    let stream = data["streams"]
        .as_array()
        .unwrap()
        .iter()
        .find(|stream| stream["codec_type"] == "video")
        .unwrap();
    let codec = stream["codec_name"].as_str().unwrap().to_string();
    let (num, den) = stream["r_frame_rate"].as_str().unwrap().split_once('/').unwrap();
    let fps = num.parse::<f64>().unwrap() / den.parse::<f64>().unwrap();
    let bitrate = data["format"]["bit_rate"].as_str().unwrap().parse::<f64>().unwrap();
    (codec, fps, bitrate)
}

/// Brightest pixel in the lower third of a scaled-down grayscale frame.
fn lower_third_brightest(path: &str, at_seconds: f64) -> f64 {
    let output = Command::new("ffmpeg")
        .args([
            "-i",
            path,
            "-ss",
            &at_seconds.to_string(),
            "-frames:v",
            "1",
            "-vf",
            "scale=64:64",
        ])
        .args(["-f", "rawvideo", "-pix_fmt", "gray", "-"])
        .output()
        .expect("ffmpeg must be installed to sample frames");
    assert!(output.status.success(), "ffmpeg frame grab failed for {path}");
    let frame = output.stdout;
    assert_eq!(frame.len(), 64 * 64);
    let lower_third: Vec<u8> = frame.chunks(64).skip(42).flatten().copied().collect();
    f64::from(*lower_third.iter().max().unwrap())
}

/// Total brightness in the lower third — measures how much of a cue is visible.
fn lower_third_sum(path: &str, at_seconds: f64) -> f64 {
    let output = Command::new("ffmpeg")
        .args([
            "-i",
            path,
            "-ss",
            &at_seconds.to_string(),
            "-frames:v",
            "1",
            "-vf",
            "scale=64:64",
        ])
        .args(["-f", "rawvideo", "-pix_fmt", "gray", "-"])
        .output()
        .expect("ffmpeg must be installed to sample frames");
    assert!(output.status.success(), "ffmpeg frame grab failed for {path}");
    let frame = output.stdout;
    assert_eq!(frame.len(), 64 * 64);
    frame.chunks(64).skip(42).flatten().map(|pixel| f64::from(*pixel)).sum()
}
