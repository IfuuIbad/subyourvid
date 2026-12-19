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
async fn usage_lists_a_project_with_its_video_size_and_export_state(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_usage.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let video_bytes = bytes.len() as u64;
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    let body = app.get("/api/storage/usage").await.assert_ok().json();
    let entry = body["projects"]
        .as_array()
        .unwrap()
        .iter()
        .find(|project| project["id"].as_u64() == Some(id))
        .expect("the uploaded project should be listed");
    assert_eq!(entry["videoBytes"], json!(video_bytes));
    assert_eq!(entry["canFreeSpace"], json!(false));
    assert!(body["totalBytes"].as_u64().unwrap() >= video_bytes);
    Ok(())
}

#[laravel::test]
async fn usage_marks_a_project_free_able_once_it_has_a_finished_export(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4(
        "syv_fixture_usage_exported.mp4",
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

    let body = app.get("/api/storage/usage").await.assert_ok().json();
    let entry = body["projects"]
        .as_array()
        .unwrap()
        .iter()
        .find(|project| project["id"].as_u64() == Some(id))
        .expect("the exported project should be listed");
    assert_eq!(entry["canFreeSpace"], json!(true));
    Ok(())
}

#[laravel::test]
async fn usage_omits_a_project_once_its_video_is_freed(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_usage_freed.mp4", "testsrc=duration=1:size=320x240:rate=30");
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

    let body = app.get("/api/storage/usage").await.assert_ok().json();
    let listed = body["projects"]
        .as_array()
        .unwrap()
        .iter()
        .any(|project| project["id"].as_u64() == Some(id));
    assert!(!listed, "a freed project's video should no longer be listed");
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
