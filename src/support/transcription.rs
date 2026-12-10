use laravel::storage::{self, NotFound};
use serde::{Deserialize, Serialize};

use crate::services::whisper::{WhisperLanguage, WhisperModel};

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

/// Which pipeline step a running job is inside, so the UI can label the bar
/// honestly (extract audio -> whisper inference -> build the document).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TranscriptionPhase {
    Extracting,
    Transcribing,
    Parsing,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TranscriptionStatus {
    pub state: TranscriptionState,
    pub progress: i32,
    pub model: WhisperModel,
    // default keeps status files written before the language picker readable
    #[serde(default)]
    pub language: WhisperLanguage,
    // absent for queued/done/error and for status files written before phases existed
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub phase: Option<TranscriptionPhase>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

impl TranscriptionStatus {
    pub fn at(
        state: TranscriptionState,
        progress: i32,
        model: WhisperModel,
        language: WhisperLanguage,
    ) -> TranscriptionStatus {
        TranscriptionStatus {
            state,
            progress,
            model,
            language,
            phase: None,
            error: None,
        }
    }

    /// A running status inside a known pipeline phase.
    pub fn running(
        phase: TranscriptionPhase,
        progress: i32,
        model: WhisperModel,
        language: WhisperLanguage,
    ) -> TranscriptionStatus {
        TranscriptionStatus {
            state: TranscriptionState::Running,
            progress,
            model,
            language,
            phase: Some(phase),
            error: None,
        }
    }

    pub fn failed(model: WhisperModel, language: WhisperLanguage, error: impl Into<String>) -> TranscriptionStatus {
        TranscriptionStatus {
            state: TranscriptionState::Error,
            progress: 100,
            model,
            language,
            phase: None,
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
