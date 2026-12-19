use std::process::Command;

use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use laravel::http::client::Attachment;
use laravel::model::{create, update};
use laravel::storage;
use laravel::testing::prelude::*;
use tokio::sync::Mutex;

// Shares storage/testing/app/videos/{id} with tests/projects.rs (see its comment); serialize
// the same way. Speaker avatars live under the real storage/app (not storage/testing/app, a
// pre-existing bug in project_avatars.rs this feature works around rather than fixes -- see
// tests/project_avatars.rs's comment), so the avatar test below uses a speaker id none of
// that file's tests touch.
static STORAGE_GUARD: Mutex<()> = Mutex::const_new(());

#[laravel::test]
async fn duplicating_copies_the_video_and_core_metadata(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_dup_core.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    let body = app
        .post(format!("/api/projects/{id}/duplicate"))
        .await
        .assert_status(201)
        .json();
    let copy_id = body["id"].as_u64().unwrap();
    assert_ne!(copy_id, id);
    assert_eq!(body["name"], json!("clip copy"));

    let copy = app.get(format!("/api/projects/{copy_id}")).await.assert_ok().json();
    assert_eq!(copy["width"], created["width"]);
    assert_eq!(copy["height"], created["height"]);
    assert_eq!(copy["durationFrames"], created["durationFrames"]);
    assert_eq!(copy["status"], json!("draft"));

    app.get(format!("/api/projects/{copy_id}/video")).await.assert_ok();
    Ok(())
}

#[laravel::test]
async fn duplicating_copies_the_subtitle_document_and_speakers(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let bytes = fixture_mp4(
        "syv_fixture_dup_subtitle.mp4",
        "testsrc=duration=1:size=320x240:rate=30",
    );
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let document = json!({
        "version": 1,
        "fps": { "numerator": 30, "denominator": 1 },
        "speakers": [
            { "id": 1, "name": "Budi", "color": "#ff0000" },
            { "id": 2, "name": "Ani", "color": "#00ff00" },
        ],
        "cues": [{ "id": 1, "startFrame": 0, "endFrame": 30, "text": "hello", "speakerId": 1 }],
    });
    app.put(format!("/api/projects/{id}/subtitle"))
        .json(document)
        .await
        .assert_ok();
    // `subtitle_doc_path` is only set by the transcribe job, not by a plain subtitle edit (see
    // the handler's comment); set it directly here to simulate a transcribed-then-edited project.
    let mut project = Project::find(id).await?.unwrap();
    update!(project {
        subtitle_doc_path: Some(format!("projects/{id}/subtitle.json")),
    })
    .await?;

    let copy_id = app
        .post(format!("/api/projects/{id}/duplicate"))
        .await
        .assert_status(201)
        .json()["id"]
        .as_u64()
        .unwrap();

    let copy = app.get(format!("/api/projects/{copy_id}")).await.assert_ok().json();
    assert_eq!(copy["status"], json!("ready"));
    let copied_doc = app
        .get(format!("/api/projects/{copy_id}/subtitle"))
        .await
        .assert_ok()
        .json();
    assert_eq!(copied_doc["cues"][0]["text"], json!("hello"));
    assert_eq!(copied_doc["speakers"][0]["name"], json!("Budi"));
    Ok(())
}

#[laravel::test]
async fn duplicating_a_project_with_a_freed_video_is_rejected(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_dup_freed.mp4", "testsrc=duration=1:size=320x240:rate=30");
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

    app.post(format!("/api/projects/{id}/duplicate"))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn duplicating_copies_a_speakers_avatar_file(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let bytes = fixture_mp4("syv_fixture_dup_avatar.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let speaker_id = 9001;
    let png = fixture_png("syv_fixture_dup_avatar.png");
    let avatar_path = app
        .post(format!("/api/projects/{id}/speakers/{speaker_id}/avatar"))
        .attach("avatar", Attachment::from_data(png, "budi.png"))
        .await
        .assert_status(200)
        .json()["avatarPath"]
        .as_str()
        .unwrap()
        .to_string();
    let document = json!({
        "version": 1,
        "fps": { "numerator": 30, "denominator": 1 },
        "speakers": [
            { "id": speaker_id, "name": "Budi", "color": "#ff0000", "avatarPath": avatar_path },
            { "id": speaker_id + 1, "name": "Ani", "color": "#00ff00" },
        ],
        "cues": [],
    });
    app.put(format!("/api/projects/{id}/subtitle"))
        .json(document)
        .await
        .assert_ok();

    let copy_id = app
        .post(format!("/api/projects/{id}/duplicate"))
        .await
        .assert_status(201)
        .json()["id"]
        .as_u64()
        .unwrap();

    app.get(format!("/api/projects/{copy_id}/speakers/{speaker_id}/avatar"))
        .await
        .assert_ok()
        .assert_header("content-type", "image/png");
    let copied_doc = app
        .get(format!("/api/projects/{copy_id}/subtitle"))
        .await
        .assert_ok()
        .json();
    assert_ne!(copied_doc["speakers"][0]["avatarPath"], json!(avatar_path));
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

fn fixture_png(name: &str) -> Vec<u8> {
    let path = std::env::temp_dir().join(name);
    let output = Command::new("ffmpeg")
        .args(["-y", "-f", "lavfi", "-i", "color=red:size=4x4", "-frames:v", "1"])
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
