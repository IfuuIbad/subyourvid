//! Downloading whisper.cpp ggml models into the models directory, shared by
//! the `model:download` console command and the in-app `ModelDownload` job.
//! Each model's live state sits beside its file (`{model}.downloading.json`)
//! so the picker can poll progress without touching the queue.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use laravel::http::client;
use laravel::stream::TryStreamExt;
use serde::{Deserialize, Serialize};
use tokio::io::AsyncWriteExt;
use tokio::sync::mpsc::UnboundedSender;

use crate::config::services::Whisper;
use crate::services::whisper::WhisperModel;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DownloadState {
    Downloading,
    Installed,
    Error,
    Cancelled,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadStatus {
    pub state: DownloadState,
    #[serde(default)]
    pub bytes_downloaded: u64,
    #[serde(default)]
    pub bytes_total: u64,
    #[serde(default)]
    pub bytes_per_second: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eta_seconds: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

impl DownloadStatus {
    pub fn downloading() -> DownloadStatus {
        DownloadStatus {
            state: DownloadState::Downloading,
            bytes_downloaded: 0,
            bytes_total: 0,
            bytes_per_second: 0,
            eta_seconds: None,
            error: None,
        }
    }

    pub fn progress(bytes_downloaded: u64, bytes_total: u64, bytes_per_second: u64) -> DownloadStatus {
        DownloadStatus {
            state: DownloadState::Downloading,
            bytes_downloaded,
            bytes_total,
            bytes_per_second,
            eta_seconds: (bytes_per_second > 0 && bytes_total > bytes_downloaded)
                .then(|| (bytes_total - bytes_downloaded) / bytes_per_second),
            error: None,
        }
    }

    pub fn installed(bytes_total: u64) -> DownloadStatus {
        DownloadStatus {
            state: DownloadState::Installed,
            bytes_downloaded: bytes_total,
            bytes_total,
            bytes_per_second: 0,
            eta_seconds: None,
            error: None,
        }
    }

    pub fn failed(error: impl Into<String>) -> DownloadStatus {
        DownloadStatus {
            state: DownloadState::Error,
            bytes_downloaded: 0,
            bytes_total: 0,
            bytes_per_second: 0,
            eta_seconds: None,
            error: Some(error.into()),
        }
    }

    pub fn cancelled() -> DownloadStatus {
        DownloadStatus {
            state: DownloadState::Cancelled,
            bytes_downloaded: 0,
            bytes_total: 0,
            bytes_per_second: 0,
            eta_seconds: None,
            error: None,
        }
    }
}

#[derive(Debug, thiserror::Error)]
pub enum DownloadError {
    #[error("the model download was cancelled")]
    Cancelled,
    #[error(transparent)]
    Http(#[from] laravel::http::client::Error),
    #[error(transparent)]
    Io(#[from] std::io::Error),
    #[error(transparent)]
    Json(#[from] serde_json::Error),
}

/// The finished `ggml-<model>.bin`; its presence means the model is installed.
pub fn target_path(config: &Whisper, model: WhisperModel) -> PathBuf {
    Path::new(&config.models_dir).join(model.file_name())
}

/// An interrupted download never leaves a broken model: writes land here first.
pub fn partial_path(config: &Whisper, model: WhisperModel) -> PathBuf {
    Path::new(&config.models_dir).join(format!("{}.part", model.file_name()))
}

/// The small silero VAD model whisper-cli loads with `--vad-model`, as
/// published by whisper.cpp's `models/download-vad-model.sh`.
pub const VAD_MODEL_FILE: &str = "ggml-silero-v5.1.2.bin";

pub fn vad_model_path(config: &Whisper) -> PathBuf {
    Path::new(&config.models_dir).join(VAD_MODEL_FILE)
}

/// Fetches the silero VAD model when missing so a VAD-enabled transcribe run
/// never has to manage it (tiny download, same partial-file safety as models).
pub async fn ensure_vad_model(config: &Whisper) -> Result<PathBuf, DownloadError> {
    let target = vad_model_path(config);
    if target.exists() {
        return Ok(target);
    }
    std::fs::create_dir_all(&config.models_dir)?;
    let part = Path::new(&config.models_dir).join(format!("{VAD_MODEL_FILE}.part"));
    let cancelled = AtomicBool::new(false);
    // progress updates are dropped: the job reports transcription progress only
    let (updates, _drops) = tokio::sync::mpsc::unbounded_channel();
    match fetch_file(&config.vad_model_url, &part, &target, &cancelled, updates).await {
        Ok(_) => Ok(target),
        Err(error) => {
            let _ = tokio::fs::remove_file(&part).await;
            Err(error)
        }
    }
}

fn status_path(config: &Whisper, model: WhisperModel) -> String {
    format!(
        "{}/{}.downloading.json",
        config.models_dir.trim_end_matches('/'),
        model.as_str()
    )
}

pub async fn load(config: &Whisper, model: WhisperModel) -> Result<Option<DownloadStatus>, DownloadError> {
    match tokio::fs::read(status_path(config, model)).await {
        Ok(bytes) => Ok(Some(serde_json::from_slice(&bytes)?)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error.into()),
    }
}

/// Write via a temp file + rename so a crash can never leave a half-written state.
pub async fn save(config: &Whisper, model: WhisperModel, status: &DownloadStatus) -> Result<(), DownloadError> {
    let path = status_path(config, model);
    let tmp = format!("{path}.tmp");
    tokio::fs::write(&tmp, serde_json::to_string(status)?).await?;
    tokio::fs::rename(&tmp, &path).await?;
    Ok(())
}

/// Drops the partial file, tolerating a racing job that still holds it open.
pub async fn remove_partial(config: &Whisper, model: WhisperModel) {
    let _ = tokio::fs::remove_file(partial_path(config, model)).await;
}

/// Deletes an installed model's file and its stray download-state file, if any.
/// Callers must check the model isn't the sole installed default first (see
/// `http::handlers::models::destroy`).
pub async fn uninstall(config: &Whisper, model: WhisperModel) -> Result<(), DownloadError> {
    tokio::fs::remove_file(target_path(config, model)).await?;
    let _ = tokio::fs::remove_file(status_path(config, model)).await;
    Ok(())
}

/// Total bytes every installed ggml model (plus the shared VAD model) uses on
/// disk, for the Model AI page's disk-usage line.
pub fn disk_usage(config: &Whisper) -> u64 {
    let file_size = |path: &Path| std::fs::metadata(path).map(|meta| meta.len()).unwrap_or(0);
    WhisperModel::ALL
        .into_iter()
        .map(|model| file_size(&target_path(config, model)))
        .sum::<u64>()
        + file_size(&vad_model_path(config))
}

/// Streams the model into the models directory, reporting
/// `(bytes_downloaded, bytes_total)` per chunk over `updates` and aborting as
/// soon as `cancelled` flips. Every failure path drops the partial file.
/// Returns the downloaded size.
pub async fn download(
    config: &Whisper,
    model: WhisperModel,
    cancelled: &AtomicBool,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<u64, DownloadError> {
    let target = target_path(config, model);
    if target.exists() {
        return Ok(tokio::fs::metadata(&target).await?.len());
    }
    std::fs::create_dir_all(&config.models_dir)?;
    match fetch(config, model, cancelled, updates).await {
        Ok(bytes) => Ok(bytes),
        Err(error) => {
            remove_partial(config, model).await;
            Err(error)
        }
    }
}

async fn fetch(
    config: &Whisper,
    model: WhisperModel,
    cancelled: &AtomicBool,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<u64, DownloadError> {
    let url = format!("{}/{}", config.model_base_url.trim_end_matches('/'), model.file_name());
    fetch_file(
        &url,
        &partial_path(config, model),
        &target_path(config, model),
        cancelled,
        updates,
    )
    .await
}

/// Streams `url` into `part` and renames it onto `target` on success, reporting
/// `(bytes_downloaded, bytes_total)` per chunk over `updates` and aborting as
/// soon as `cancelled` flips. Leaves cleanup of `part` to the caller.
pub async fn fetch_file(
    url: &str,
    part: &Path,
    target: &Path,
    cancelled: &AtomicBool,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<u64, DownloadError> {
    let response = client::get(url.to_string()).ensure_successful().stream().await?;
    let total = response
        .header("content-length")
        .and_then(|length| length.parse::<u64>().ok())
        .unwrap_or(1);
    let mut file = tokio::fs::File::create(part).await?;
    let mut downloaded = 0u64;
    let mut chunks = response.chunks();
    while let Some(chunk) = chunks.try_next().await? {
        if cancelled.load(Ordering::Relaxed) {
            return Err(DownloadError::Cancelled);
        }
        file.write_all(&chunk).await?;
        downloaded += chunk.len() as u64;
        let _ = updates.send((downloaded, total));
    }
    file.flush().await?;
    drop(file);
    tokio::fs::rename(part, target).await?;
    Ok(downloaded)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn status(bytes_downloaded: u64, bytes_total: u64, bytes_per_second: u64) -> DownloadStatus {
        DownloadStatus::progress(bytes_downloaded, bytes_total, bytes_per_second)
    }

    #[test]
    fn progress_reports_a_remaining_time_from_the_average_rate() {
        let status = status(250, 1000, 100);
        assert_eq!(status.bytes_downloaded, 250);
        assert_eq!(status.eta_seconds, Some(7));
    }

    #[test]
    fn progress_omits_the_remaining_time_without_a_rate_or_a_total() {
        assert_eq!(status(250, 1000, 0).eta_seconds, None);
        assert_eq!(status(1000, 1000, 100).eta_seconds, None);
        assert_eq!(status(250, 0, 100).eta_seconds, None);
    }

    #[test]
    fn states_serialize_for_the_picker() {
        assert_eq!(
            serde_json::to_string(&DownloadStatus::downloading()).unwrap(),
            r#"{"state":"downloading","bytesDownloaded":0,"bytesTotal":0,"bytesPerSecond":0}"#
        );
        assert!(
            serde_json::to_string(&DownloadStatus::failed("boom"))
                .unwrap()
                .contains(r#""error":"boom""#)
        );
    }
}
