//! Closes out job state the app left running when it was last killed. `reclaim_stale_jobs`
//! runs once, right after `migrate --force` and before the launcher spawns the server and queue
//! worker (see `bin/launcher/setup.rs`), so by the time it runs, the process that would have
//! been running a job has already died with the whole app — a `Running`/`Queued` row or status
//! file at that point can only be stale. See docs/development.md's "Process lifecycle" section
//! for the cancel-on-close policy this backs.

use laravel::model::update;

use crate::models::{ExportJob, ExportStatus, Project};
use crate::services::export_video;
use crate::support::{diarization, settings, transcription};

#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct ReclaimSummary {
    pub export_jobs: usize,
    pub transcriptions: usize,
    pub diarizations: usize,
}

impl ReclaimSummary {
    pub fn total(&self) -> usize {
        self.export_jobs + self.transcriptions + self.diarizations
    }
}

pub async fn reclaim_stale_jobs() -> laravel::Result<ReclaimSummary> {
    Ok(ReclaimSummary {
        export_jobs: reclaim_export_jobs().await?,
        transcriptions: reclaim_transcriptions().await?,
        diarizations: reclaim_diarizations().await?,
    })
}

/// Export jobs: an `mp4` left behind by a killed ffmpeg is incomplete, so it (and its `.log`/
/// `.ass`/`.srt` siblings) is deleted rather than left looking like a finished export.
async fn reclaim_export_jobs() -> laravel::Result<usize> {
    let export_dir = settings::export_dir(&settings::load().await?);
    let mut reclaimed = 0;
    for mut job in ExportJob::query().get().await? {
        if !matches!(job.status, ExportStatus::Queued | ExportStatus::Running) {
            continue;
        }
        if let Some(stem) = export_video::export_stem(job.project_id, job.kind) {
            for extension in ["mp4", "log", "ass", "srt"] {
                let _ = std::fs::remove_file(export_dir.join(format!("{stem}.{extension}")));
            }
        }
        update!(job {
            status: ExportStatus::Failed,
            error: "cancelled: the app closed while this export was running".to_string(),
        })
        .await?;
        reclaimed += 1;
    }
    Ok(reclaimed)
}

/// Transcriptions: the extracted wav is scratch input, not an output, so it's deleted outright
/// rather than kept — it isn't on the `app` storage disk, so a real filesystem path is used
/// directly, same as `jobs::transcribe` does when it creates it.
async fn reclaim_transcriptions() -> laravel::Result<usize> {
    let mut reclaimed = 0;
    for project in Project::query().get().await? {
        let Some(status) = transcription::load(project.id).await? else {
            continue;
        };
        if !matches!(
            status.state,
            transcription::TranscriptionState::Queued | transcription::TranscriptionState::Running
        ) {
            continue;
        }
        transcription::save(
            project.id,
            &transcription::TranscriptionStatus::failed(
                status.model,
                status.language,
                "cancelled: the app closed while transcribing",
            ),
        )
        .await?;
        let wav = std::path::Path::new("storage/app/projects")
            .join(project.id.to_string())
            .join("audio.wav");
        let _ = std::fs::remove_file(wav);
        reclaimed += 1;
    }
    Ok(reclaimed)
}

/// Diarization has its own `Cancelled` state (see `support::diarization`), unlike transcription
/// and export — reuse it instead of overloading `Error` for the same "the app closed" outcome.
async fn reclaim_diarizations() -> laravel::Result<usize> {
    let mut reclaimed = 0;
    for project in Project::query().get().await? {
        let Some(status) = diarization::load(project.id).await? else {
            continue;
        };
        if !matches!(
            status.state,
            diarization::DiarizeState::Queued | diarization::DiarizeState::Running
        ) {
            continue;
        }
        diarization::save(project.id, &diarization::DiarizationStatus::cancelled()).await?;
        reclaimed += 1;
    }
    Ok(reclaimed)
}
