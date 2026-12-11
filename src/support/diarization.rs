//! Where a project's automatic speaker-detection run stands, persisted so the
//! status endpoint can answer while the `Diarize` queue job works in the
//! background. Mirrors `transcription.rs`; the finished speaker segments ride
//! along on the done state so the editor can turn them into cue suggestions.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use laravel::storage::{self, NotFound};
use serde::{Deserialize, Serialize};
use tokio::sync::mpsc::UnboundedSender;

use crate::config::services::Whisper;
use crate::services::model_download::{self, DownloadError};

/// The ONNX speaker-embedding model the auto detector loads, stored next to
/// the whisper ggml models (docs/diarization-spike.md).
pub const ENGINE_MODEL_FILE: &str = "campplus_cn_en_common_200k.onnx";

pub fn engine_model_path(config: &Whisper) -> std::path::PathBuf {
    std::path::Path::new(&config.models_dir).join(ENGINE_MODEL_FILE)
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiarizeState {
    Queued,
    Running,
    Done,
    Error,
    Cancelled,
}

/// Which pipeline step a running job is inside, so the UI can label the bar
/// honestly (fetch model -> extract audio -> cluster speakers).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiarizePhase {
    Downloading,
    Extracting,
    Diarizing,
}

/// One contiguous stretch of speech attributed to a speaker. `speaker` ids are
/// assigned in order of first appearance. Mirrors
/// `services::diarize::SpeakerSegment` (kept separate so this module compiles
/// without the `diarization` engine feature).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiarizeSegment {
    pub start: f64,
    pub end: f64,
    pub speaker: usize,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiarizationStatus {
    pub state: DiarizeState,
    pub progress: i32,
    // absent for queued/done/error/cancelled and for status files without a phase
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub phase: Option<DiarizePhase>,
    // the detected speech stretches, once the run finishes
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub segments: Option<Vec<DiarizeSegment>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

impl DiarizationStatus {
    pub fn at(state: DiarizeState, progress: i32) -> DiarizationStatus {
        DiarizationStatus {
            state,
            progress,
            phase: None,
            segments: None,
            error: None,
        }
    }

    /// A running status inside a known pipeline phase.
    pub fn running(phase: DiarizePhase, progress: i32) -> DiarizationStatus {
        DiarizationStatus {
            state: DiarizeState::Running,
            progress,
            phase: Some(phase),
            segments: None,
            error: None,
        }
    }

    pub fn done(segments: Vec<DiarizeSegment>) -> DiarizationStatus {
        DiarizationStatus {
            state: DiarizeState::Done,
            progress: 100,
            phase: None,
            segments: Some(segments),
            error: None,
        }
    }

    pub fn failed(error: impl Into<String>) -> DiarizationStatus {
        DiarizationStatus {
            state: DiarizeState::Error,
            progress: 100,
            phase: None,
            segments: None,
            error: Some(error.into()),
        }
    }

    pub fn cancelled() -> DiarizationStatus {
        DiarizationStatus {
            state: DiarizeState::Cancelled,
            progress: 100,
            phase: None,
            segments: None,
            error: None,
        }
    }
}

pub async fn load(project_id: u64) -> laravel::Result<Option<DiarizationStatus>> {
    match storage::disk("app")?
        .json::<DiarizationStatus>(&path(project_id))
        .await
    {
        Ok(status) => Ok(Some(status)),
        Err(error) if error.is::<NotFound>() => Ok(None),
        Err(error) => Err(error),
    }
}

/// Write via a temp file + move so a crash can never leave a half-written status.
pub async fn save(project_id: u64, status: &DiarizationStatus) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let path = path(project_id);
    let tmp = format!("{path}.tmp");
    disk.put(&tmp, serde_json::to_string(status)?).await?;
    disk.move_to(&tmp, &path).await?;
    Ok(())
}

fn path(project_id: u64) -> String {
    format!("projects/{project_id}/diarization.json")
}

/// Why an auto-detection run stopped. `Cancelled` is not a failure: the job
/// closes its state as cancelled, not error.
#[derive(Debug, thiserror::Error)]
pub enum AnalyzeError {
    #[error("the diarization run was cancelled")]
    Cancelled,
    #[error("the diarization engine failed: {0}")]
    Engine(String),
    #[error("the diarization engine is not included in this build")]
    Missing,
}

/// The engine step behind the `diarization` cargo feature: 16 kHz wav ->
/// speaker segments, streaming `(windows_done, windows_total)` over `updates`
/// and aborting between windows once `cancelled` flips.
pub fn analyze(
    wav: &Path,
    model: &Path,
    cancelled: &AtomicBool,
    updates: &UnboundedSender<(u64, u64)>,
) -> Result<Vec<DiarizeSegment>, AnalyzeError> {
    #[cfg(feature = "diarization")]
    {
        let samples = crate::services::diarize::read_wav(wav).map_err(|error| AnalyzeError::Engine(error.to_string()))?;
        let hooks = crate::services::diarize::Hooks {
            cancelled: Some(cancelled),
            updates: Some(updates),
        };
        let segments = crate::services::diarize::diarize_with_hooks(&samples, model, None, &hooks);
        segments
            .map(|segments| {
                segments
                    .into_iter()
                    .map(|segment| DiarizeSegment {
                        start: segment.start,
                        end: segment.end,
                        speaker: segment.speaker,
                    })
                    .collect()
            })
            .map_err(|error| match error {
                crate::services::diarize::DiarizeError::Cancelled => AnalyzeError::Cancelled,
                other => AnalyzeError::Engine(other.to_string()),
            })
    }
    #[cfg(not(feature = "diarization"))]
    {
        let _ = (wav, model, cancelled, updates);
        Err(AnalyzeError::Missing)
    }
}

/// Fetch the embedding model on first use (mirrors `ensure_vad_model`),
/// reporting `(bytes_downloaded, bytes_total)` and aborting on `cancelled`.
pub async fn ensure_engine_model(
    config: &Whisper,
    model_url: &str,
    cancelled: &AtomicBool,
    updates: &UnboundedSender<(u64, u64)>,
) -> Result<PathBuf, DownloadError> {
    let target = engine_model_path(config);
    if target.exists() {
        return Ok(target);
    }
    std::fs::create_dir_all(&config.models_dir)?;
    let part = Path::new(&config.models_dir).join(format!("{ENGINE_MODEL_FILE}.part"));
    match model_download::fetch_file(model_url, &part, &target, cancelled, updates.clone()).await {
        Ok(_) => Ok(target),
        Err(error) => {
            let _ = tokio::fs::remove_file(&part).await;
            Err(error)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn states_serialize_for_the_picker() {
        assert_eq!(
            serde_json::to_string(&DiarizationStatus::at(DiarizeState::Queued, 0)).unwrap(),
            r#"{"state":"queued","progress":0}"#
        );
        assert_eq!(
            serde_json::to_string(&DiarizationStatus::done(vec![DiarizeSegment {
                start: 1.5,
                end: 3.0,
                speaker: 1
            }]))
            .unwrap(),
            r#"{"state":"done","progress":100,"segments":[{"start":1.5,"end":3.0,"speaker":1}]}"#
        );
    }

    #[test]
    fn the_wire_shape_matches_the_frontend_types() {
        let status = DiarizationStatus {
            state: DiarizeState::Running,
            progress: 35,
            phase: Some(DiarizePhase::Diarizing),
            segments: None,
            error: None,
        };
        assert_eq!(
            serde_json::to_string(&status).unwrap(),
            r#"{"state":"running","progress":35,"phase":"diarizing"}"#
        );
    }
}
