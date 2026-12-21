use std::path::PathBuf;

use laravel::storage;
use serde::{Deserialize, Serialize};

use crate::services::whisper::WhisperModel;

const PATH: &str = "settings.json";

/// App-wide, user-editable settings (not per-project). Persisted as JSON on
/// the `app` disk, same as the per-project status files in `support/`.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct AppSettings {
    pub export_dir: Option<String>,
    /// The model the transcribe picker preselects; `None` keeps the built-in
    /// recommendation (see `default_model`).
    pub default_model: Option<WhisperModel>,
}

pub async fn load() -> laravel::Result<AppSettings> {
    match storage::disk("app")?.json::<AppSettings>(PATH).await {
        Ok(settings) => Ok(settings),
        Err(error) if error.is::<storage::NotFound>() => Ok(AppSettings::default()),
        Err(error) => Err(error),
    }
}

/// Write via a temp file + move so a crash can never leave a half-written settings file.
pub async fn save(settings: &AppSettings) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let tmp = format!("{PATH}.tmp");
    disk.put(&tmp, serde_json::to_string(settings)?).await?;
    disk.move_to(&tmp, PATH).await?;
    Ok(())
}

/// `<user>/Videos/SubYourVid` — works in dev and the portable exe, no admin needed.
/// `USERPROFILE` covers Windows; `HOME` covers the Linux/macOS Docker dev setup.
pub fn default_export_dir() -> PathBuf {
    let home = std::env::var("USERPROFILE")
        .or_else(|_| std::env::var("HOME"))
        .unwrap_or_else(|_| ".".to_string());
    PathBuf::from(home).join("Videos").join("SubYourVid")
}

pub fn export_dir(settings: &AppSettings) -> PathBuf {
    settings
        .export_dir
        .as_ref()
        .map(PathBuf::from)
        .unwrap_or_else(default_export_dir)
}

/// `large-v3` is the built-in recommendation (see `WHISPER_CHOICES`'s doc
/// comment in `resources/js/lib/transcribe.ts`) until the user picks another
/// installed model as default on the Model AI page.
pub fn default_model(settings: &AppSettings) -> WhisperModel {
    settings.default_model.unwrap_or(WhisperModel::LargeV3)
}

#[derive(Debug, thiserror::Error)]
pub enum ExportDirError {
    #[error("the folder path must be absolute")]
    NotAbsolute,
    #[error("can't write to this folder: {0}")]
    NotWritable(std::io::Error),
}

/// Confirms `path` is absolute and writable, creating it if missing. Returns
/// `path` unchanged (not canonicalized) so the saved setting still reads the
/// way the user typed it, instead of Windows' `\\?\`-prefixed form.
pub async fn validate_export_dir(path: &std::path::Path) -> Result<PathBuf, ExportDirError> {
    if !path.is_absolute() {
        return Err(ExportDirError::NotAbsolute);
    }
    tokio::fs::create_dir_all(path)
        .await
        .map_err(ExportDirError::NotWritable)?;
    let probe = path.join(".subyourvid-write-test");
    tokio::fs::write(&probe, b"")
        .await
        .map_err(ExportDirError::NotWritable)?;
    let _ = tokio::fs::remove_file(&probe).await;
    Ok(path.to_path_buf())
}
