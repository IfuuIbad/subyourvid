use std::time::{SystemTime, UNIX_EPOCH};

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
    // the UI's estimate denominator; absent when the project has no frame count yet
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub audio_duration_secs: Option<f64>,
    // wall-clock run start, so a reload can still compute elapsed time
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub started_at_ms: Option<u64>,
    // true when GPU was requested but this run fell back to CPU because the
    // Vulkan loader isn't on this machine; absent (false) for older status files
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub gpu_fallback: bool,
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
            audio_duration_secs: None,
            started_at_ms: None,
            gpu_fallback: false,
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
            audio_duration_secs: None,
            started_at_ms: None,
            gpu_fallback: false,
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
            audio_duration_secs: None,
            started_at_ms: None,
            gpu_fallback: false,
        }
    }

    /// Attaches the run's audio length and wall-clock start, so the UI's
    /// elapsed/duration estimate survives a reload instead of resetting.
    pub fn with_timing(mut self, audio_duration_secs: Option<f64>, started_at_ms: u64) -> TranscriptionStatus {
        self.audio_duration_secs = audio_duration_secs;
        self.started_at_ms = Some(started_at_ms);
        self
    }

    /// Marks that this run fell back to CPU because the Vulkan loader wasn't
    /// on this machine, so the UI can tell the user instead of staying silent.
    pub fn with_gpu_fallback(mut self, gpu_fallback: bool) -> TranscriptionStatus {
        self.gpu_fallback = gpu_fallback;
        self
    }
}

/// Audio length in seconds from the project's own frame count and rate — no
/// probing needed, the project already carries both.
pub fn audio_duration_secs(duration_frames: i64, fps_num: i32, fps_den: i32) -> Option<f64> {
    if fps_num <= 0 || fps_den <= 0 || duration_frames <= 0 {
        return None;
    }
    Some(duration_frames as f64 * fps_den as f64 / fps_num as f64)
}

pub fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_audio_duration_from_frames_and_rate() {
        assert_eq!(audio_duration_secs(900, 30, 1), Some(30.0));
        assert_eq!(audio_duration_secs(30000, 30000, 1001), Some(1001.0)); // NTSC: 30000 frames at 29.97fps = 1001s
    }

    #[test]
    fn has_no_duration_without_a_valid_frame_rate_or_length() {
        assert_eq!(audio_duration_secs(0, 30, 1), None);
        assert_eq!(audio_duration_secs(900, 0, 1), None);
        assert_eq!(audio_duration_secs(900, 30, 0), None);
        assert_eq!(audio_duration_secs(-1, 30, 1), None);
    }
}
