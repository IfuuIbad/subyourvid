use tokio::sync::Mutex;

use app::jobs::Diarize;
use app::models::Project;
use app::support::diarization::{
    self, DiarizationStatus, DiarizePhase, DiarizeSegment, DiarizeState, ENGINE_MODEL_FILE,
};
use laravel::process;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::json;

// Job tests write into `storage/app/projects/{id}` whose id sequence restarts
// per isolated test DB, so parallel threads clobber each other's staged files.
// Serialize like tests/export_video.rs does.
static JOB_GUARD: Mutex<()> = Mutex::const_new(());

const MODELS_DIR: &str = "storage/testing/diarize-models";

/// Pinned models dir so runs never touch the developer's real models. No URL is
/// set: the HTTP client stalls behind system proxies here, so every job test
/// stages the model and fails (or cancels) before any fetch.
fn diarize_env() -> Application {
    app::testing::configure()
        .with_env("WHISPER_MODELS_DIR", MODELS_DIR)
        .with_env("DIARIZATION_MODEL_URL", "http://127.0.0.1:48272/campplus.onnx")
        .create()
}

#[laravel::test]
async fn diarizing_a_project_queues_the_diarize_job(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app.post(format!("/api/projects/{}/diarize", project.id)).await;
    response.assert_status(202);

    assert!(response.json()["jobId"].is_string());
    queue.assert_pushed_where::<Diarize>(|job| job.project.id == project.id);
    disk.assert_exists(&format!("projects/{}/diarization.json", project.id))
        .await;
    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Queued);
    Ok(())
}

/// The auto-chain (mode Otomatis) posts here once the transcript is accepted:
/// the finished transcribe flow must hand off to a queued Diarize job, and a
/// double-fired chain call before the worker picks it up re-attaches instead
/// of stacking a second job.
#[laravel::test]
async fn the_transcribe_auto_chain_enqueues_the_diarize_job(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/diarize", project.id);

    // The transcribe run the chain follows (mode Otomatis chose it).
    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small" }))
        .await
        .assert_status(202);

    // The chain call from the accept flow, then an accidental double-fire.
    let response = app.post(&url).await;
    response.assert_status(202);
    assert!(response.json()["jobId"].is_string());
    // The re-attach answer proves no second job was queued.
    app.post(&url)
        .await
        .assert_json(json!({ "running": true, "state": "queued" }));

    queue.assert_pushed_where::<Diarize>(|job| job.project.id == project.id);
    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Queued);
    disk.assert_exists(&format!("projects/{}/diarization.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn diarize_reattaches_while_a_run_is_live_instead_of_double_queuing(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;
    diarization::save(project.id, &DiarizationStatus::running(DiarizePhase::Diarizing, 45)).await?;

    let response = app.post(format!("/api/projects/{}/diarize", project.id)).await;
    response.assert_status(202);
    response.assert_json(json!({ "running": true, "state": "running" }));
    queue.assert_nothing_pushed();
    Ok(())
}

#[laravel::test]
async fn diarize_status_reports_progress_and_segments(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/diarize", project.id);
    app.get(&url).await.assert_status(404);

    diarization::save(project.id, &DiarizationStatus::running(DiarizePhase::Downloading, 20)).await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "running", "progress": 20, "phase": "downloading" }));

    diarization::save(
        project.id,
        &DiarizationStatus::done(vec![DiarizeSegment {
            start: 0.5,
            end: 1.25,
            speaker: 1,
        }]),
    )
    .await?;
    app.get(&url).await.assert_ok().assert_json(json!({
        "state": "done",
        "progress": 100,
        "segments": [{ "start": 0.5, "end": 1.25, "speaker": 1 }],
    }));

    diarization::save(project.id, &DiarizationStatus::failed("boom")).await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "error", "progress": 100, "error": "boom" }));
    Ok(())
}

#[laravel::test]
async fn cancelling_a_diarize_run_writes_the_cancelled_state(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/diarize", project.id);
    diarization::save(project.id, &DiarizationStatus::running(DiarizePhase::Diarizing, 30)).await?;

    app.delete(&url).await.assert_ok();
    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Cancelled);
    Ok(())
}

#[laravel::test]
async fn the_diarize_failed_hook_closes_a_running_state_file(_app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    diarization::save(project.id, &DiarizationStatus::running(DiarizePhase::Diarizing, 50)).await?;

    // The worker's timeout death lands in `failed` with a JobTimedOut error.
    Diarize {
        project: project.clone(),
    }
    .failed(&laravel::Error::msg("the job ran longer than its timeout of 2h"))
    .await?;

    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Error);
    assert!(status.error.unwrap().contains("timeout"));
    Ok(())
}

#[laravel::test(app = diarize_env)]
async fn a_failing_diarize_attempt_ends_in_error_not_running(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    // Stage a garbage embedding model so the run skips any fetch and dies in
    // the engine (the fake ffmpeg writes no wav) — offline and deterministic.
    std::fs::create_dir_all(MODELS_DIR)?;
    std::fs::write(format!("{MODELS_DIR}/{ENGINE_MODEL_FILE}"), b"not an onnx model")?;
    let processes = process::fake().with("ffmpeg *", "");

    app.job(Diarize {
        project: project.clone(),
    })
    .await
    .assert_failed();

    processes.assert_ran_where(|process| process.program().to_string_lossy() == "ffmpeg");
    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Error);
    assert_eq!(status.progress, 100);
    assert!(status.error.is_some());
    let _ = std::fs::remove_file(format!("{MODELS_DIR}/{ENGINE_MODEL_FILE}"));
    Ok(())
}

#[laravel::test(app = diarize_env)]
async fn a_cancel_requested_before_the_job_starts_stops_it(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    diarization::save(project.id, &DiarizationStatus::cancelled()).await?;

    // Cancelled is a clean close, not a failure.
    app.job(Diarize {
        project: project.clone(),
    })
    .await
    .assert_succeeded();

    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Cancelled);
    Ok(())
}
