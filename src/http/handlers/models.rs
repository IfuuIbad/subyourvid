use laravel::config::Section;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::config::services::Whisper;
use crate::services::model_download::{self, DownloadState};
use crate::services::whisper::{self, WhisperModel};
use crate::support::settings::{self, AppSettings};

/// Every whisper model with its install, download, and default state, so the
/// picker can badge all rows at once, plus the detected local backend
/// (gpu/cpu + name) for the transcribe dialog's transparency line and the
/// total disk space every installed model (plus the shared VAD model) uses.
pub async fn index(config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    let settings = settings::load().await?;
    let default_model = settings::default_model(&settings);
    let mut models = Vec::new();
    let mut probe_model = None;
    for model in WhisperModel::ALL {
        let target = model_download::target_path(&config, model);
        let installed = target.exists();
        let size_bytes = installed.then(|| std::fs::metadata(&target).map(|meta| meta.len()).unwrap_or(0));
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
            "sizeBytes": size_bytes,
            "default": model == default_model,
        }));
    }
    let device = whisper::device_info(&config, probe_model.as_deref()).await;
    Ok(Json(json!({
        "models": models,
        "device": device,
        "diskUsageBytes": model_download::disk_usage(&config),
    })))
}

/// Uninstalls an installed model. Blocks when it's the default and the last
/// installed model — there would be nothing left to transcribe with — and
/// otherwise falls the default back to another installed model first, so
/// `settings::default_model` never points at a file that's gone.
pub async fn destroy(Params(model): Params<WhisperModel>, config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    if !model_download::target_path(&config, model).exists() {
        return Ok(Json(json!({ "model": model.as_str(), "installed": false })));
    }
    if let Some(status) = model_download::load(&config, model).await?
        && status.state == DownloadState::Downloading
    {
        invalid!("model" => "this model is downloading; cancel the download before uninstalling it");
    }
    let settings = settings::load().await?;
    if settings::default_model(&settings) == model {
        let fallback = WhisperModel::ALL
            .into_iter()
            .find(|&other| other != model && model_download::target_path(&config, other).exists());
        match fallback {
            Some(fallback) => {
                settings::save(&AppSettings {
                    default_model: Some(fallback),
                    ..settings
                })
                .await?
            }
            None => invalid!("model" => "install another model before uninstalling the only installed one"),
        }
    }
    model_download::uninstall(&config, model).await?;
    Ok(Json(json!({ "model": model.as_str(), "installed": false })))
}
