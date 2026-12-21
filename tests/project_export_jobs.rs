use std::path::{Path, PathBuf};
use std::process::Command;

use app::jobs::ExportVideo;
use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use app::support::settings::{self, AppSettings};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::{Value, json};

// `ExportVideo` writes straight to the configured export folder on the real
// disk (ffmpeg needs a real path), bypassing the storage facade `_disk`
// fakes, so a project id shared with another test (including
// `tests/export_video.rs`, run as its own `cargo test` process) would
// clobber that test's output. Give the project an id no other process would
// pick, and point every test that actually runs a job at its own temp
// folder, via `set_export_dir`, so none of them ever touch the real
// `<user>/Videos/SubYourVid` default.
fn unique_id() -> u64 {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let millis = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64;
    millis * 1000 + COUNTER.fetch_add(1, Ordering::Relaxed)
}

fn test_export_dir() -> PathBuf {
    std::env::temp_dir().join(format!("syv_export_jobs_test_{}", unique_id()))
}

/// Settings live on the `app` disk, so this needs that test's own `storage::fake("app")`.
async fn set_export_dir(dir: &Path) {
    settings::save(&AppSettings {
        export_dir: Some(dir.to_string_lossy().into_owned()),
        ..AppSettings::default()
    })
    .await
    .unwrap();
}

#[laravel::test]
async fn queueing_video_exports_creates_one_job_per_layout(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/export-jobs", project.id))
        .json(json!({ "kinds": ["mp4_shorts", "mp4_landscape"] }))
        .await;
    response.assert_status(202);

    let jobs = response.json()["jobs"].as_array().unwrap().clone();
    assert_eq!(jobs.len(), 2);
    assert_eq!(jobs[0]["kind"], "mp4_shorts");
    assert_eq!(jobs[1]["kind"], "mp4_landscape");
    for entry in &jobs {
        assert_eq!(entry["status"], "queued");
        assert_eq!(entry["progress"], 0);
    }
    let first = jobs[0]["id"].as_u64().unwrap();
    let second = jobs[1]["id"].as_u64().unwrap();
    queue.assert_pushed_times::<ExportVideo>(2);
    queue.assert_pushed_where::<ExportVideo>(|job| job.export_job.id == first);
    queue.assert_pushed_where::<ExportVideo>(|job| job.export_job.id == second);

    // The history endpoint lists both, newest first.
    app.get(format!("/api/projects/{}/export-jobs", project.id))
        .await
        .assert_ok()
        .assert_json(json!({ "jobs": [
            { "id": second, "kind": "mp4_landscape", "status": "queued", "progress": 0 },
            { "id": first, "kind": "mp4_shorts", "status": "queued", "progress": 0 },
        ]}));
    Ok(())
}

#[laravel::test]
async fn queueing_a_square_export_accepts_and_echoes_its_options(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/export-jobs", project.id))
        .json(json!({
            "kinds": ["mp4_square"],
            "resolutionHeight": 720,
            "fps": 24,
            "encoder": "h264_nvenc",
            "crf": 28,
            "burnSubtitles": false,
            "burnAvatars": false,
            "separateSrt": true,
        }))
        .await;
    response.assert_status(202);
    queue.assert_pushed_times::<ExportVideo>(1);
    response.assert_json(json!({ "jobs": [{
        "kind": "mp4_square",
        "resolutionHeight": 720,
        "fps": 24,
        "encoder": "h264_nvenc",
        "crf": 28,
        "burnSubtitles": false,
        "burnAvatars": false,
        "separateSrt": true,
    }] }));
    Ok(())
}

#[laravel::test]
async fn queued_exports_report_progress_and_produce_both_layouts(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _queue = queue::fake();
    let export_dir = test_export_dir();
    set_export_dir(&export_dir).await;
    let source = fixture_mp4(
        "syv_jobs_acceptance.mp4",
        "color=c=black:size=640x360:rate=30:duration=3",
    );
    let project = create!(Project {
        id: unique_id(),
        name: "Export Jobs",
        video_path: source.to_string_lossy(),
        fps_num: 30,
        fps_den: 1,
        width: 640,
        height: 360,
        duration_frames: 90,
    })
    .await?;

    let response = app
        .post(format!("/api/projects/{}/export-jobs", project.id))
        .json(json!({ "kinds": ["mp4_shorts", "mp4_landscape"] }))
        .await;
    response.assert_status(202);
    let jobs = response.json()["jobs"].as_array().unwrap().clone();

    let outputs = [
        ("mp4_shorts", "shorts", 1080, 1920),
        ("mp4_landscape", "landscape", 1920, 1080),
    ];
    for (entry, (kind, name, width, height)) in jobs.iter().zip(outputs) {
        assert_eq!(entry["kind"], kind);
        let id = entry["id"].as_u64().unwrap();
        let url = format!("/api/projects/{}/export-jobs/{id}", project.id);

        // The progress endpoint reports 0 -> 100 across the run.
        app.get(&url)
            .await
            .assert_ok()
            .assert_json(json!({ "status": "queued", "progress": 0 }));

        app.job(ExportVideo {
            export_job: ExportJob::find_or_fail(id).await?,
        })
        .await
        .assert_succeeded();

        app.get(&url)
            .await
            .assert_ok()
            .assert_json(json!({ "status": "done", "progress": 100 }));

        let output = ExportJob::find_or_fail(id).await?.output_path.unwrap();
        assert!(
            output.ends_with(&format!("{}-{name}.mp4", project.id)),
            "unexpected output path: {output}"
        );
        assert!(
            Path::new(&output).starts_with(&export_dir),
            "export must land directly in the configured folder, got {output}"
        );
        let (duration, probed_width, probed_height) = probe(&output);
        assert_eq!((probed_width, probed_height), (width, height));
        assert!(
            (duration - 3.0).abs() < 0.25,
            "output should match the 3s source, got {duration}s"
        );

        app.get(format!("{url}/download"))
            .await
            .assert_ok()
            .assert_download(&format!("{}-{name}.mp4", project.id));

        // "Buka folder": the primary action once an export is done.
        let opened = app.post(format!("{url}/open-folder")).await;
        opened.assert_ok();
        let body = opened.json();
        assert_eq!(body["path"], output);
        assert_eq!(body["opened"], cfg!(windows));
    }
    Ok(())
}

/// Regression: a WIP build of the word-level effects once shipped a
/// document with an `Effect` variant the final enum didn't match, so a
/// queued export job deserialized its stored subtitle document, failed, and
/// landed in `failed_jobs`. Covers the two effects that shipped in the final
/// enum (`WordBounce`, `WordGlow`) by actually running the job end to end,
/// not just round-tripping the enum in isolation.
#[laravel::test]
async fn exporting_a_video_with_word_bounce_and_word_glow_effects_succeeds(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _queue = queue::fake();
    let export_dir = test_export_dir();
    set_export_dir(&export_dir).await;
    let source = fixture_mp4(
        "syv_jobs_word_effects.mp4",
        "color=c=black:size=640x360:rate=30:duration=1",
    );
    let project = create!(Project {
        id: unique_id(),
        name: "Word Effects Export",
        video_path: source.to_string_lossy(),
        fps_num: 30,
        fps_den: 1,
        width: 640,
        height: 360,
        duration_frames: 30,
    })
    .await?;

    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": { "numerator": 30, "denominator": 1 },
            "cues": [
                { "id": 1, "startFrame": 0, "endFrame": 15, "text": "bounce", "style": { "effects": [{ "type": "wordBounce" }] } },
                { "id": 2, "startFrame": 15, "endFrame": 30, "text": "glow", "style": { "effects": [{ "type": "wordGlow" }] } },
            ],
        }))
        .await
        .assert_ok();

    let response = app
        .post(format!("/api/projects/{}/export-jobs", project.id))
        .json(json!({ "kinds": ["mp4_shorts"] }))
        .await;
    response.assert_status(202);
    let id = response.json()["jobs"][0]["id"].as_u64().unwrap();

    app.job(ExportVideo {
        export_job: ExportJob::find_or_fail(id).await?,
    })
    .await
    .assert_succeeded();

    let export_job = ExportJob::find_or_fail(id).await?;
    assert_eq!(export_job.status, ExportStatus::Done);
    assert!(Path::new(&export_job.output_path.unwrap()).exists());
    Ok(())
}

#[laravel::test]
async fn downloading_refuses_a_file_outside_the_configured_export_folder(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    set_export_dir(&test_export_dir()).await;
    let project = Project::factory().create().await?;

    let outside = std::env::temp_dir().join(format!("syv_outside_export_{}.mp4", unique_id()));
    std::fs::write(&outside, b"not really a video").unwrap();
    let job = create!(ExportJob::factory() {
        project: &project,
        kind: ExportKind::Mp4Landscape,
        status: ExportStatus::Done,
        output_path: Some(outside.to_string_lossy().into_owned()),
    })
    .await?;

    app.get(format!("/api/projects/{}/export-jobs/{}/download", project.id, job.id))
        .await
        .assert_status(404);
    Ok(())
}

#[laravel::test]
async fn export_jobs_reject_bad_kinds_and_foreign_jobs(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/export-jobs", project.id);

    app.post(&url).json(json!({ "kinds": [] })).await.assert_status(422);
    app.post(&url)
        .json(json!({ "kinds": ["srt"] }))
        .await
        .assert_status(422);
    app.post(&url)
        .json(json!({ "kinds": ["mp4_landscape"], "crf": 99 }))
        .await
        .assert_status(422);
    app.post(&url)
        .json(json!({ "kinds": ["mp4_landscape"], "fps": 0 }))
        .await
        .assert_status(422);
    app.post(&url)
        .json(json!({ "kinds": ["mp4_landscape"], "encoder": "av1_svt" }))
        .await
        .assert_status(422);
    queue.assert_nothing_pushed();

    // A job from another project is invisible here, and unfinished exports
    // have nothing to download.
    let other = Project::factory().create().await?;
    let foreign = create!(ExportJob::factory() { project: &other, kind: ExportKind::Mp4Shorts }).await?;
    let mine = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    app.get(format!("{url}/{}", foreign.id)).await.assert_status(404);
    app.get(format!("{url}/{}/download", foreign.id))
        .await
        .assert_status(404);
    app.get(format!("{url}/{}/download", mine.id)).await.assert_status(404);
    Ok(())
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
