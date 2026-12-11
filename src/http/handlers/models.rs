use laravel::config::Section;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::Whisper;
use crate::services::model_download::{self, DownloadState};
use crate::services::whisper::WhisperModel;

/// Every whisper model with its install and download state, so the picker can
/// badge all rows at once.
pub async fn index(config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    let mut models = Vec::new();
    for model in WhisperModel::ALL {
        let installed = model_download::target_path(&config, model).exists();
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
    Ok(Json(Value::Array(models)))
}
