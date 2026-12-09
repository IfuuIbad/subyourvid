use app::jobs::Transcribe;
use app::models::Project;
use app::services::whisper::WhisperModel;
use app::support::transcription::{self, TranscriptionState, TranscriptionStatus};
use laravel::model::update;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::json;

#[laravel::test]
async fn transcribing_a_project_queues_the_transcribe_job(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small" }))
        .await;
    response.assert_status(202);

    assert!(response.json()["jobId"].is_string());
    response.assert_json(json!({ "model": "small" }));
    queue.assert_pushed_where::<Transcribe>(|job| job.project.id == project.id && job.model == WhisperModel::Small);
    app.assert_database_has("projects", json!({ "id": project.id, "whisper_model": "small" }))
        .await;
    disk.assert_exists(&format!("projects/{}/transcription.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn transcribe_falls_back_to_the_projects_saved_model(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let mut project = Project::factory().create().await?;
    update!(project {
        whisper_model: WhisperModel::Base
    })
    .await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);

    queue.assert_pushed_where::<Transcribe>(|job| job.model == WhisperModel::Base);
    Ok(())
}

#[laravel::test]
async fn transcribe_rejects_unknown_models(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "huge" }))
        .await
        .assert_status(422);

    queue.assert_nothing_pushed();
    Ok(())
}

#[laravel::test]
async fn transcribe_status_reports_progress(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/transcribe", project.id);

    app.get(&url).await.assert_status(404);

    transcription::save(
        project.id,
        &TranscriptionStatus::at(TranscriptionState::Running, 40, WhisperModel::Small),
    )
    .await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "running", "progress": 40, "model": "small" }));

    transcription::save(project.id, &TranscriptionStatus::failed(WhisperModel::Small, "boom")).await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "error", "progress": 100, "error": "boom" }));
    Ok(())
}
