use std::process::Command;

use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use app::services::whisper::{WhisperLanguage, WhisperModel};
use app::support::transcription::{self, TranscriptionState, TranscriptionStatus};
use laravel::http::client::Attachment;
use laravel::model::{create, update};
use laravel::storage;
use laravel::testing::prelude::*;
use tokio::sync::Mutex;

// Tests below write into storage/testing/app/videos/{id} or .../projects/{id} (see
// src/testing.rs's APP_STORAGE_PATH override) whose id sequence restarts per isolated
// test DB, so parallel threads can clobber or (once a project is deleted) yank a
// directory out from under a concurrently running sibling. Serialize like
// tests/project_transcriptions.rs does.
static STORAGE_GUARD: Mutex<()> = Mutex::const_new(());
const TEST_STORAGE_ROOT: &str = "storage/testing/app";

#[laravel::test]
async fn uploading_a_video_creates_a_project_with_probe_fields(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4(
        "syv_fixture_ntsc.mp4",
        "testsrc=duration=1:size=320x240:rate=30000/1001",
    );

    app.post("/api/projects")
        .form([("name", "My Clip")])
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .assert_json(json!({
            "name": "My Clip",
            "fps": { "numerator": 30000, "denominator": 1001 },
            "width": 320,
            "height": 240,
            "durationFrames": 30,
        }));

    let projects = Project::query().get().await?;
    let project = projects.first().unwrap();
    assert_eq!(
        project.video_path,
        format!("{TEST_STORAGE_ROOT}/videos/{}/source.mp4", project.id)
    );
    assert!(std::path::Path::new(&project.video_path).exists());
    assert_eq!(project.duration_frames, 30);
    Ok(())
}

#[laravel::test]
async fn uploading_a_non_video_is_rejected_with_422(app: Application) -> laravel::Result<()> {
    app.post("/api/projects")
        .attach("video", Attachment::from_data(b"not a video".to_vec(), "notes.txt"))
        .await
        .assert_status(422);
    Ok(())
}

/// The `mimes` rule sniffs real content (see `laravel-rust-http`'s `UploadedFile::extension`),
/// not the client-supplied filename, so simply renaming a non-video file to `.mp4` must not
/// bypass validation.
#[laravel::test]
async fn a_non_video_renamed_with_an_mp4_extension_is_still_rejected(app: Application) -> laravel::Result<()> {
    app.post("/api/projects")
        .attach("video", Attachment::from_data(b"not a video".to_vec(), "clip.mp4"))
        .await
        .assert_status(422);
    Ok(())
}

/// A hostile client filename (path-traversal segments, shell metacharacters) must never affect
/// where the upload lands: `store` always derives `video_path` from the project's own numeric id.
#[laravel::test]
async fn a_hostile_client_filename_does_not_escape_the_storage_directory(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4(
        "syv_fixture_hostile_filename.mp4",
        "testsrc=duration=1:size=320x240:rate=30",
    );

    let created = app
        .post("/api/projects")
        .attach(
            "video",
            Attachment::from_data(bytes, "../../../../../../../../tmp/syv_hostile_traversal_marker.mp4"),
        )
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    let project = Project::find_or_fail(id).await?;
    assert_eq!(
        project.video_path,
        format!("{TEST_STORAGE_ROOT}/videos/{id}/source.mp4")
    );
    assert!(std::path::Path::new(&project.video_path).exists());
    Ok(())
}

/// A malformed `{project}` route parameter (non-numeric, or shaped like a path-traversal
/// attempt) must 404 rather than leak a 500 or fall through to another project's data.
#[laravel::test]
async fn a_malformed_project_id_404s_on_every_project_route(app: Application) -> laravel::Result<()> {
    for id in ["abc", "-1", "1.5", "..%2f..%2fetc%2fpasswd", "1e9999999999"] {
        for suffix in ["", "/video", "/thumbnail"] {
            app.get(format!("/api/projects/{id}{suffix}")).await.assert_status(404);
        }
    }
    Ok(())
}

#[laravel::test]
async fn listing_projects_returns_newest_first_with_probe_fields(app: Application) -> laravel::Result<()> {
    let older = Project::factory().create().await?;
    let newer = Project::factory().create().await?;

    let body = app.get("/api/projects").await.assert_ok().json();
    let projects = body["projects"].as_array().unwrap();
    assert_eq!(projects.len(), 2);
    assert_eq!(projects[0]["id"], json!(newer.id));
    assert_eq!(
        projects[0]["fps"],
        json!({ "numerator": newer.fps_num, "denominator": newer.fps_den })
    );
    assert_eq!(projects[0]["width"], json!(newer.width));
    assert_eq!(projects[0]["height"], json!(newer.height));
    assert_eq!(projects[0]["durationFrames"], json!(newer.duration_frames));
    assert_eq!(projects[1]["id"], json!(older.id));
    Ok(())
}

#[laravel::test]
async fn showing_a_project_returns_probe_fields_and_video_url(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["id"], json!(project.id));
    assert_eq!(body["name"], json!(project.name));
    assert_eq!(
        body["fps"],
        json!({ "numerator": project.fps_num, "denominator": project.fps_den })
    );
    assert_eq!(body["width"], json!(project.width));
    assert_eq!(body["height"], json!(project.height));
    assert_eq!(body["durationFrames"], json!(project.duration_frames));
    assert_eq!(body["videoUrl"], json!(format!("/api/projects/{}/video", project.id)));
    assert!(body["createdAt"].is_string());
    Ok(())
}

#[laravel::test]
async fn serving_the_source_video_delivers_the_uploaded_file(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_video_route.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();

    app.get(format!("/api/projects/{}/video", created["id"].as_u64().unwrap()))
        .await
        .assert_ok()
        .assert_header("content-type", "video/mp4");
    Ok(())
}

#[laravel::test]
async fn uploading_a_video_generates_a_thumbnail(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_thumbnail.mp4", "testsrc=duration=2:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    let body = app.get(format!("/api/projects/{id}")).await.assert_ok().json();
    assert_eq!(body["thumbnailUrl"], json!(format!("/api/projects/{id}/thumbnail")));

    app.get(format!("/api/projects/{id}/thumbnail"))
        .await
        .assert_ok()
        .assert_header("content-type", "image/jpeg");
    Ok(())
}

#[laravel::test]
async fn an_old_project_without_a_thumbnail_404s(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["thumbnailUrl"], json!(null));

    app.get(format!("/api/projects/{}/thumbnail", project.id))
        .await
        .assert_status(404);
    Ok(())
}

#[laravel::test]
async fn a_freshly_uploaded_project_has_the_draft_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("draft"));
    Ok(())
}

#[laravel::test]
async fn a_queued_or_running_transcription_reports_the_transcribing_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            40,
            WhisperModel::Tiny,
            WhisperLanguage::default(),
        ),
    )
    .await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("transcribing"));
    Ok(())
}

#[laravel::test]
async fn a_failed_transcription_reports_the_failed_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::failed(WhisperModel::Tiny, WhisperLanguage::default(), "boom"),
    )
    .await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("failed"));
    Ok(())
}

#[laravel::test]
async fn a_transcribed_project_without_an_export_reports_the_ready_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        subtitle_doc_path: Some(format!("storage/app/projects/{}/subtitles.json", project.id)),
    })
    .await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("ready"));
    Ok(())
}

#[laravel::test]
async fn a_project_with_a_finished_export_reports_the_exported_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let mut export_job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(export_job {
        status: ExportStatus::Done
    })
    .await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("exported"));
    Ok(())
}

#[laravel::test]
async fn a_project_whose_latest_export_failed_reports_the_failed_status(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let mut export_job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Srt }).await?;
    update!(export_job {
        status: ExportStatus::Failed
    })
    .await?;

    let body = app
        .get(format!("/api/projects/{}", project.id))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["status"], json!("failed"));
    Ok(())
}

#[laravel::test]
async fn deleting_a_project_removes_its_row_and_video_directory(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let bytes = fixture_mp4("syv_fixture_delete.mp4", "testsrc=duration=1:size=320x240:rate=30");
    let created = app
        .post("/api/projects")
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let video_dir = format!("{TEST_STORAGE_ROOT}/videos/{id}");
    assert!(std::path::Path::new(&video_dir).exists());

    app.delete(format!("/api/projects/{id}")).await.assert_status(204);

    assert!(Project::find(id).await?.is_none());
    assert!(!std::path::Path::new(&video_dir).exists());
    app.get(format!("/api/projects/{id}")).await.assert_status(404);
    Ok(())
}

#[laravel::test]
async fn searching_matches_a_project_by_title(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let matching = create!(Project::factory() { name: "Interview with the unicorn farmer".to_string() }).await?;
    let other = create!(Project::factory() { name: "Quarterly earnings call".to_string() }).await?;

    let body = app.get("/api/projects?q=unicorn").await.assert_ok().json();
    let ids: Vec<u64> = body["projects"]
        .as_array()
        .unwrap()
        .iter()
        .map(|project| project["id"].as_u64().unwrap())
        .collect();
    assert_eq!(ids, vec![matching.id]);
    assert!(!ids.contains(&other.id));
    Ok(())
}

#[laravel::test]
async fn searching_matches_a_project_by_cue_text(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        subtitle_doc_path: Some(format!("storage/app/projects/{}/subtitles.json", project.id)),
    })
    .await?;
    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": { "numerator": 30, "denominator": 1 },
            "cues": [{ "id": 1, "startFrame": 0, "endFrame": 30, "text": "the jellyfish parade starts at noon" }],
        }))
        .await
        .assert_ok();

    let body = app.get("/api/projects?q=jellyfish").await.assert_ok().json();
    let ids: Vec<u64> = body["projects"]
        .as_array()
        .unwrap()
        .iter()
        .map(|project| project["id"].as_u64().unwrap())
        .collect();
    assert_eq!(ids, vec![project.id]);
    Ok(())
}

/// A draft project (never transcribed) has no subtitle document on disk. Search must not
/// call `project_subtitles::load_document` for it -- that call creates an empty document as
/// a side effect, which would silently give every draft a subtitle file just by searching.
#[laravel::test]
async fn searching_does_not_create_a_subtitle_document_for_a_draft_project(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let disk = storage::fake("app")?;
    let project = create!(Project::factory() { name: "Untouched draft".to_string() }).await?;

    let body = app.get("/api/projects?q=jellyfish").await.assert_ok().json();
    assert_eq!(body["projects"].as_array().unwrap().len(), 0);
    disk.assert_missing(&format!("projects/{}/subtitle.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn deleting_a_project_cascades_its_export_jobs(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let project = Project::factory().create().await?;
    let export_job = create!(ExportJob::factory() { project: &project, kind: ExportKind::Srt }).await?;

    app.delete(format!("/api/projects/{}", project.id))
        .await
        .assert_status(204);

    assert!(ExportJob::find(export_job.id).await?.is_none());
    Ok(())
}

#[laravel::test]
async fn deleting_a_project_that_was_never_transcribed_still_succeeds(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let project = Project::factory().create().await?;

    app.delete(format!("/api/projects/{}", project.id))
        .await
        .assert_status(204);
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
