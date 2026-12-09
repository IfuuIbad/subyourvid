use std::path::{Path, PathBuf};
use std::process::Command;

use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use app::services::export_video;
use app::support::subtitle::document::SubtitleDocument;
use app::support::subtitle::frame::Fps;
use app::support::subtitle::style::{CueStyle, Effect, Rgba, TextStyle};
use app::support::timeline::{Segment, Timeline};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;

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

    let outputs = [
        (ExportKind::Mp4Shorts, "shorts", 1080, 1920),
        (ExportKind::Mp4Landscape, "landscape", 1920, 1080),
    ];
    for (kind, name, width, height) in outputs {
        let mut job = create!(ExportJob::factory() { project: &project, kind }).await?;
        export_video::run(&mut job, &project, &timeline, &document, &style).await?;

        let job = ExportJob::find_or_fail(job.id).await?;
        assert_eq!(job.status, ExportStatus::Done);
        assert_eq!(job.progress, 100);
        let output = job.output_path.unwrap();
        assert!(Path::new(&output).exists(), "output missing: {output}");
        assert!(output.ends_with(&format!("exports/{name}.mp4")));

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
    export_video::run(&mut job, &project, &timeline, &document, &TextStyle::default()).await?;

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
    let burned = std::fs::read_to_string(Path::new(&output).parent().unwrap().join("landscape.ass")).unwrap();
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
    let source = std::env::temp_dir().join("syv_broken_export.mp4");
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
    )
    .await
    .unwrap_err();
    assert!(error.to_string().contains("ffmpeg failed"));

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Failed);
    assert!(!job.error.unwrap().trim().is_empty(), "stderr tail expected");
    Ok(())
}

async fn project_with_source(source: &Path, duration_frames: i64) -> laravel::Result<Project> {
    create!(Project {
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
    let path = std::env::temp_dir().join(name);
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
