use laravel::config::Section;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::config::services::Whisper;
use crate::services::model_download;
use crate::services::whisper::WhisperModel;
use crate::support::settings::{self, AppSettings};

/// Sets the model the transcribe picker preselects. Must already be
/// installed, so the default never points at a model that isn't usable yet.
pub async fn update(Params(model): Params<WhisperModel>, config: Section<Whisper>) -> laravel::Result<Json<Value>> {
    if !model_download::target_path(&config, model).exists() {
        invalid!("model" => "install this model before setting it as default");
    }
    let settings = settings::load().await?;
    settings::save(&AppSettings {
        default_model: Some(model),
        ..settings
    })
    .await?;
    Ok(Json(json!({ "model": model.as_str(), "default": true })))
}
