use laravel::prelude::*;
use serde_json::{Value, json};

use crate::jobs::Diarize;
use crate::models::Project;
use crate::support::diarization::{self, DiarizationStatus, DiarizeState};

/// Start an automatic speaker-detection run for the project. Idempotent:
/// re-posting while a run is queued/running just re-attaches to it, while
/// posting after done/error/cancelled starts a fresh run (the UI's re-run).
pub async fn store(project: Project) -> laravel::Result<(StatusCode, Json<Value>)> {
    if let Some(status) = diarization::load(project.id).await? {
        if matches!(status.state, DiarizeState::Queued | DiarizeState::Running) {
            return Ok((
                StatusCode::ACCEPTED,
                Json(json!({ "running": true, "state": status.state })),
            ));
        }
    }
    diarization::save(project.id, &DiarizationStatus::at(DiarizeState::Queued, 0)).await?;
    let job_id = Diarize { project }.dispatch().await?;
    Ok((StatusCode::ACCEPTED, Json(json!({ "jobId": job_id }))))
}

/// Report the current run: queued, running (with phase + progress percent),
/// done (with the detected speaker segments), cancelled, or error.
pub async fn show(project: Project) -> laravel::Result<Json<DiarizationStatus>> {
    let status = diarization::load(project.id).await?.or_abort(404)?;
    Ok(Json(status))
}

/// Cancel a queued/running run: the job stops at its next window and closes the
/// state as cancelled.
pub async fn destroy(project: Project) -> laravel::Result<Json<Value>> {
    if let Some(status) = diarization::load(project.id).await? {
        if matches!(status.state, DiarizeState::Queued | DiarizeState::Running) {
            diarization::save(project.id, &DiarizationStatus::cancelled()).await?;
        }
    }
    Ok(Json(json!({ "state": "cancelled" })))
}
