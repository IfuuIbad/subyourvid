use std::process::Command;

use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use laravel::http::client::Attachment;
use laravel::model::{create, update};
use laravel::testing::prelude::*;
use tokio::sync::Mutex;

// Shares storage/testing/app/videos/{id} with tests/projects.rs (see its comment); serialize
// the same way.
static STORAGE_GUARD: Mutex<()> = Mutex::const_new(());

#[laravel::test]
async fn freeing_the_video_requires_a_finished_export(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4(
        "syv_fixture_free_unexported.mp4",
        "testsrc=duration=1:size=320x240:rate=30",
    );
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    app.delete(format!("/api/projects/{id}/video")).await.assert_status(422);

    let project = Project::find(id).await?.unwrap();
    assert!(std::path::Path::new(&project.video_path).exists());
    Ok(())
}

#[laravel::test]
async fn freeing_the_video_removes_it_once_exported(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4(
        "syv_fixture_free_exported.mp4",
        "testsrc=duration=1:size=320x240:rate=30",
    );
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let project = Project::find(id).await?.unwrap();
    let mut export_job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(export_job {
        status: ExportStatus::Done,
    })
    .await?;

    app.delete(format!("/api/projects/{id}/video")).await.assert_status(204);

    assert!(!std::path::Path::new(&project.video_path).exists());
    assert!(Project::find(id).await?.is_some());
    app.get(format!("/api/projects/{id}/export-jobs")).await.assert_ok();
    Ok(())
}

#[laravel::test]
async fn freeing_an_already_freed_video_is_a_no_op(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_free_twice.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let project = Project::find(id).await?.unwrap();
    let mut export_job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(export_job {
        status: ExportStatus::Done,
    })
    .await?;
    app.delete(format!("/api/projects/{id}/video")).await.assert_status(204);

    app.delete(format!("/api/projects/{id}/video")).await.assert_status(204);
    Ok(())
}

/// Tiny real mp4 generated with ffmpeg so probing runs against actual video bytes.
fn fixture_mp4(name: &str, lavfi: &str) -> Vec<u8> {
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
    std::fs::read(&path).unwrap()
}
