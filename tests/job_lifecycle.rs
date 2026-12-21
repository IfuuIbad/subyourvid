use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use app::support::diarization::{DiarizationStatus, DiarizeState};
use app::support::job_lifecycle::reclaim_stale_jobs;
use app::support::transcription::{TranscriptionState, TranscriptionStatus};
use app::support::{diarization, transcription};
use laravel::model::{create, update};
use laravel::storage;
use laravel::testing::prelude::*;
use serde_json::json;

fn unique_id() -> u64 {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let millis = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64;
    millis * 1000 + COUNTER.fetch_add(1, Ordering::Relaxed)
}

async fn stage_export_dir(app: &Application) -> std::path::PathBuf {
    let folder = std::env::temp_dir().join(format!("syv_job_lifecycle_{}", unique_id()));
    std::fs::create_dir_all(&folder).unwrap();
    app.put("/api/export-settings")
        .json(json!({ "path": folder.to_string_lossy() }))
        .await
        .assert_ok();
    folder
}

#[laravel::test]
async fn reclaim_cancels_queued_and_running_export_jobs_and_deletes_their_partial_files(
    app: Application,
) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let export_dir = stage_export_dir(&app).await;
    let project = Project::factory().create().await?;

    let mut running = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(running {
        status: ExportStatus::Running,
        progress: 40
    })
    .await?;
    let queued = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Shorts }).await?;
    let mut done = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Square }).await?;
    update!(done {
        status: ExportStatus::Done,
        output_path: Some("out.mp4".to_string()),
    })
    .await?;

    for stem in [format!("{}-landscape", project.id), format!("{}-shorts", project.id)] {
        for extension in ["mp4", "log", "ass", "srt"] {
            std::fs::write(export_dir.join(format!("{stem}.{extension}")), b"partial").unwrap();
        }
    }

    let summary = reclaim_stale_jobs().await?;

    assert_eq!(summary.export_jobs, 2);
    let running = ExportJob::find_or_fail(running.id).await?;
    assert_eq!(running.status, ExportStatus::Failed);
    assert_eq!(
        running.error.as_deref(),
        Some("cancelled: the app closed while this export was running")
    );
    let queued = ExportJob::find_or_fail(queued.id).await?;
    assert_eq!(queued.status, ExportStatus::Failed);
    for extension in ["mp4", "log", "ass", "srt"] {
        assert!(
            !export_dir
                .join(format!("{}-landscape.{extension}", project.id))
                .exists()
        );
        assert!(!export_dir.join(format!("{}-shorts.{extension}", project.id)).exists());
    }

    // Untouched: already finished before the app closed.
    let done = ExportJob::find_or_fail(done.id).await?;
    assert_eq!(done.status, ExportStatus::Done);
    assert_eq!(done.output_path.as_deref(), Some("out.mp4"));
    Ok(())
}

#[laravel::test]
async fn reclaim_leaves_failed_and_done_export_jobs_alone(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _export_dir = stage_export_dir(&app).await;
    let project = Project::factory().create().await?;
    let mut failed = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(failed {
        status: ExportStatus::Failed,
        error: Some("ffmpeg crashed".to_string()),
    })
    .await?;

    let summary = reclaim_stale_jobs().await?;

    assert_eq!(summary.export_jobs, 0);
    let failed = ExportJob::find_or_fail(failed.id).await?;
    assert_eq!(failed.error.as_deref(), Some("ffmpeg crashed"));
    Ok(())
}

#[laravel::test]
async fn reclaim_cancels_a_stale_transcription_and_removes_its_temp_wav(_app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let stuck = Project::factory().create().await?;
    let finished = Project::factory().create().await?;
    transcription::save(
        stuck.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            25,
            app::services::whisper::WhisperModel::Small,
            app::services::whisper::WhisperLanguage::Auto,
        ),
    )
    .await?;
    transcription::save(
        finished.id,
        &TranscriptionStatus::at(
            TranscriptionState::Done,
            100,
            app::services::whisper::WhisperModel::Small,
            app::services::whisper::WhisperLanguage::Auto,
        ),
    )
    .await?;
    let stuck_wav = std::path::Path::new("storage/app/projects")
        .join(stuck.id.to_string())
        .join("audio.wav");
    let finished_wav = std::path::Path::new("storage/app/projects")
        .join(finished.id.to_string())
        .join("audio.wav");
    for wav in [&stuck_wav, &finished_wav] {
        std::fs::create_dir_all(wav.parent().unwrap()).unwrap();
        std::fs::write(wav, b"fake wav").unwrap();
    }

    let summary = reclaim_stale_jobs().await?;

    assert_eq!(summary.transcriptions, 1);
    let status = transcription::load(stuck.id).await?.unwrap();
    assert_eq!(status.state, TranscriptionState::Error);
    assert_eq!(
        status.error.as_deref(),
        Some("cancelled: the app closed while transcribing")
    );
    assert!(!stuck_wav.exists(), "the stale run's temp wav must be swept");

    let status = transcription::load(finished.id).await?.unwrap();
    assert_eq!(
        status.state,
        TranscriptionState::Done,
        "a finished run must be left alone"
    );
    assert!(finished_wav.exists(), "a finished run's wav must not be touched");

    let _ = std::fs::remove_dir_all(stuck_wav.parent().unwrap());
    let _ = std::fs::remove_dir_all(finished_wav.parent().unwrap());
    Ok(())
}

#[laravel::test]
async fn reclaim_cancels_a_stale_diarization_run(_app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    diarization::save(project.id, &DiarizationStatus::at(DiarizeState::Running, 60)).await?;

    let summary = reclaim_stale_jobs().await?;

    assert_eq!(summary.diarizations, 1);
    let status = diarization::load(project.id).await?.unwrap();
    assert_eq!(status.state, DiarizeState::Cancelled);
    Ok(())
}
