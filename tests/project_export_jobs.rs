use std::path::PathBuf;
use std::process::Command;

use app::jobs::ExportVideo;
use app::models::{ExportJob, ExportKind, Project};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::{Value, json};

// `ExportVideo` writes straight to `storage/app/projects/{id}/exports/` on the
// real disk, bypassing the storage facade `_disk` fakes, so a project id
// shared with another test (including `tests/export_video.rs`, run as its
// own `cargo test` process) would clobber that test's output. Give the
// project an id no other process would pick.
fn unique_id() -> u64 {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let millis = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64;
    millis * 1000 + COUNTER.fetch_add(1, Ordering::Relaxed)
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
async fn queued_exports_report_progress_and_produce_both_layouts(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _queue = queue::fake();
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
            output.ends_with(&format!("exports/{name}.mp4")),
            "unexpected output path: {output}"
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
            .assert_download(&format!("{name}.mp4"));
    }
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
