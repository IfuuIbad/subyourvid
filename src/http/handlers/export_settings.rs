use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::services::whisper;
use crate::support::settings::{self, AppSettings};

#[laravel::input]
#[validate(anyone)]
pub struct UpdateExportSettings {
    path: Option<String>,
}

/// The export folder currently in effect (configured or default).
pub async fn show() -> laravel::Result<Json<Value>> {
    Ok(Json(body(&settings::load().await?)))
}

/// Sets the export folder, or resets to the default when `path` is blank.
pub async fn update(Valid(input): Valid<UpdateExportSettings>) -> laravel::Result<Json<Value>> {
    let trimmed = input.path.unwrap_or_default();
    let trimmed = trimmed.trim();
    let export_dir = if trimmed.is_empty() {
        None
    } else {
        match settings::validate_export_dir(std::path::Path::new(trimmed)).await {
            Ok(resolved) => Some(resolved.to_string_lossy().into_owned()),
            Err(error) => invalid!("path" => error.to_string()),
        }
    };

    let settings = AppSettings {
        export_dir,
        ..settings::load().await?
    };
    settings::save(&settings).await?;
    Ok(Json(body(&settings)))
}

fn body(settings: &AppSettings) -> Value {
    json!({
        "path": settings::export_dir(settings).to_string_lossy(),
        "isDefault": settings.export_dir.is_none(),
        "defaultPath": settings::default_export_dir().to_string_lossy(),
        "gpuAvailable": whisper::gpu_hint(),
    })
}
