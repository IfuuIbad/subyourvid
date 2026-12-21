use laravel::config::Section;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::Whisper;
use crate::jobs::ModelDownload;
use crate::services::model_download::{self, DownloadState, DownloadStatus};
use crate::services::whisper::WhisperModel;

/// Start the model download and queue the job that performs it. Idempotent:
/// re-posting while the download runs just re-attaches to it.
pub async fn store(
    Params(model): Params<WhisperModel>,
    config: Section<Whisper>,
) -> laravel::Result<(StatusCode, Json<Value>)> {
    if model_download::target_path(&config, model).exists() {
        return Ok((
            StatusCode::ACCEPTED,
            Json(json!({ "model": model.as_str(), "installed": true })),
        ));
    }
    if let Some(status) = model_download::load(&config, model).await?
        && status.state == DownloadState::Downloading
    {
        return Ok((
            StatusCode::ACCEPTED,
            Json(json!({ "model": model.as_str(), "downloading": true })),
        ));
    }
    model_download::save(&config, model, &DownloadStatus::downloading()).await?;
    let job_id = ModelDownload { model }.dispatch().await?;
    Ok((
        StatusCode::ACCEPTED,
        Json(json!({ "jobId": job_id, "model": model.as_str() })),
    ))
}

/// Re-downloads an installed model to repair a possibly-corrupt file. ggml
/// model files published at huggingface.co/ggerganov/whisper.cpp aren't
/// versioned beyond their filename, so there's no "newer version" to detect —
/// a forced re-download is the honest ceiling of "update" for a whisper.cpp
/// model (surfaced on the Model AI page as "Repair / re-download").
pub async fn update(
    Params(model): Params<WhisperModel>,
    config: Section<Whisper>,
) -> laravel::Result<(StatusCode, Json<Value>)> {
    if let Some(status) = model_download::load(&config, model).await?
        && status.state == DownloadState::Downloading
    {
        return Ok((
            StatusCode::ACCEPTED,
            Json(json!({ "model": model.as_str(), "downloading": true })),
        ));
    }
    let _ = tokio::fs::remove_file(model_download::target_path(&config, model)).await;
    model_download::save(&config, model, &DownloadStatus::downloading()).await?;
    let job_id = ModelDownload { model }.dispatch().await?;
    Ok((
        StatusCode::ACCEPTED,
        Json(json!({ "jobId": job_id, "model": model.as_str() })),
    ))
}

/// Cancel a running download: drop the partial file and mark the state so the
/// job stops at its next tick.
pub async fn destroy(Params(model): Params<WhisperModel>, config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    model_download::remove_partial(&config, model).await;
    model_download::save(&config, model, &DownloadStatus::cancelled()).await?;
    Ok(Json(json!({ "model": model.as_str(), "state": "cancelled" })))
}
