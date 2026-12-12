use laravel::config::Section;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::Whisper;
use crate::services::model_download::{self, DownloadState};
use crate::services::whisper::{self, WhisperModel};

/// Every whisper model with its install and download state, so the picker can
/// badge all rows at once, plus the detected local backend (gpu/cpu + name)
/// for the transcribe dialog's transparency line.
pub async fn index(config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    let mut models = Vec::new();
    let mut probe_model = None;
    for model in WhisperModel::ALL {
        let target = model_download::target_path(&config, model);
        let installed = target.exists();
        if installed && probe_model.is_none() {
            probe_model = Some(target);
        }
        let progress = model_download::load(&config, model).await?;
        let downloading = matches!(
            progress.as_ref().map(|status| status.state),
            Some(DownloadState::Downloading)
        );
        models.push(json!({
            "name": model.as_str(),
            "installed": installed,
            "downloading": downloading,
            "progress": progress,
        }));
    }
    let device = whisper::device_info(&config, probe_model.as_deref()).await;
    Ok(Json(json!({ "models": models, "device": device })))
}
