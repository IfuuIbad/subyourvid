use laravel::storage::{self, NotFound};
use serde::{Deserialize, Serialize};

use crate::services::whisper::WhisperModel;

/// Where a project's transcription run stands, persisted so the status endpoint
/// can answer while the queue job works in the background.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TranscriptionState {
    Queued,
    Running,
    Done,
    Error,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TranscriptionStatus {
    pub state: TranscriptionState,
    pub progress: i32,
    pub model: WhisperModel,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

impl TranscriptionStatus {
    pub fn at(state: TranscriptionState, progress: i32, model: WhisperModel) -> TranscriptionStatus {
        TranscriptionStatus {
            state,
            progress,
            model,
            error: None,
        }
    }

    pub fn failed(model: WhisperModel, error: impl Into<String>) -> TranscriptionStatus {
        TranscriptionStatus {
            state: TranscriptionState::Error,
            progress: 100,
            model,
            error: Some(error.into()),
        }
    }
}

pub async fn load(project_id: u64) -> laravel::Result<Option<TranscriptionStatus>> {
    match storage::disk("app")?
        .json::<TranscriptionStatus>(&path(project_id))
        .await
    {
        Ok(status) => Ok(Some(status)),
        Err(error) if error.is::<NotFound>() => Ok(None),
        Err(error) => Err(error),
    }
}

/// Write via a temp file + move so a crash can never leave a half-written status.
pub async fn save(project_id: u64, status: &TranscriptionStatus) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let path = path(project_id);
    let tmp = format!("{path}.tmp");
    disk.put(&tmp, serde_json::to_string(status)?).await?;
    disk.move_to(&tmp, &path).await?;
    Ok(())
}

fn path(project_id: u64) -> String {
    format!("projects/{project_id}/transcription.json")
}
