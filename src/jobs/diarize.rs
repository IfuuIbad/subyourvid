use std::path::Path;
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use laravel::config::Section;
use laravel::queue::{Queueable, job};
use tokio::sync::mpsc::{UnboundedReceiver, unbounded_channel};

use crate::config::services::{Diarization, Whisper};
use crate::models::Project;
use crate::services::model_download::DownloadError;
use crate::services::whisper::{self, WhisperError};
use crate::support::diarization::{self, AnalyzeError, DiarizationStatus, DiarizePhase, DiarizeSegment, DiarizeState};

/// Overall progress band: 0-40% fetch the embedding model when missing, 45%
/// extract audio, 45-95% embedding windows + clustering, done closes at 100.
const EXTRACT_PROGRESS: i32 = 45;
const DONE_PROGRESS: i32 = 95;

#[derive(Debug, thiserror::Error)]
enum RunError {
    #[error("{0:?}")]
    Laravel(laravel::Error),
    #[error(transparent)]
    Whisper(#[from] WhisperError),
    #[error(transparent)]
    Download(DownloadError),
    #[error(transparent)]
    Analyze(AnalyzeError),
    #[error("the diarization run was cancelled")]
    Cancelled,
}

// manual: laravel::Error does not implement std::error::Error, so thiserror's
// #[from] cannot cover it
impl From<laravel::Error> for RunError {
    fn from(error: laravel::Error) -> Self {
        RunError::Laravel(error)
    }
}

/// A cancelled fetch/analyze is not a failure: it closes the state as cancelled.
impl From<DownloadError> for RunError {
    fn from(error: DownloadError) -> Self {
        match error {
            DownloadError::Cancelled => RunError::Cancelled,
            error => RunError::Download(error),
        }
    }
}

impl From<AnalyzeError> for RunError {
    fn from(error: AnalyzeError) -> Self {
        match error {
            AnalyzeError::Cancelled => RunError::Cancelled,
            error => RunError::Analyze(error),
        }
    }
}

#[derive(Queueable)]
pub struct Diarize {
    pub project: Project,
}

/// A long clip runs for a while on CPU; the queue timeout is only a backstop,
/// like Transcribe's.
#[job(timeout = 2.hours())]
impl Diarize {
    pub async fn handle(self, config: Section<Whisper>, engine: Section<Diarization>) -> laravel::Result<()> {
        match run(&self.project, &config, &engine).await {
            Ok(segments) => diarization::save(self.project.id, &DiarizationStatus::done(segments)).await,
            Err(RunError::Cancelled) => diarization::save(self.project.id, &DiarizationStatus::cancelled()).await,
            Err(error) => {
                diarization::save(self.project.id, &DiarizationStatus::failed(error.to_string())).await?;
                Err(error.into())
            }
        }
    }

    /// Closes the state when the attempt dies before `handle` can, e.g. on timeout.
    pub async fn failed(self, error: &laravel::Error) -> laravel::Result<()> {
        diarization::save(self.project.id, &DiarizationStatus::failed(error.to_string())).await
    }
}

/// Model fetch -> wav extract -> speaker detection, with a side task streaming
/// live progress into the state file and watching it for a cancel request.
async fn run(project: &Project, config: &Whisper, engine: &Diarization) -> Result<Vec<DiarizeSegment>, RunError> {
    // A cancel requested before the worker picked the job up wins outright.
    if let Some(status) = diarization::load(project.id).await? {
        if status.state == DiarizeState::Cancelled {
            return Err(RunError::Cancelled);
        }
    }
    let cancelled = Arc::new(AtomicBool::new(false));
    let model = diarization::engine_model_path(config);
    if !model.exists() {
        save_phase(project.id, DiarizePhase::Downloading, 0).await?;
        let (updates, progress) = unbounded_channel();
        let (fetched, written) = tokio::join!(
            diarization::ensure_engine_model(config, &engine.model_url, &cancelled, &updates),
            save_progress(
                progress,
                project.id,
                DiarizePhase::Downloading,
                0,
                EXTRACT_PROGRESS,
                &cancelled
            ),
        );
        written?;
        fetched?;
    }
    save_phase(project.id, DiarizePhase::Extracting, EXTRACT_PROGRESS).await?;
    let wav = Path::new("storage/app/projects")
        .join(project.id.to_string())
        .join("audio.wav");
    whisper::extract_wav(Path::new(&project.video_path), &wav, project.noise_settings().denoise).await?;
    save_phase(project.id, DiarizePhase::Diarizing, EXTRACT_PROGRESS).await?;
    let (updates, progress) = unbounded_channel();
    // The ONNX run is synchronous CPU work: keep it off the async runtime.
    let (wav_path, model_path, engine_cancelled) = (wav.clone(), model.clone(), Arc::clone(&cancelled));
    let blocking =
        tokio::task::spawn_blocking(move || diarization::analyze(&wav_path, &model_path, &engine_cancelled, &updates));
    let (segments, written) = tokio::join!(
        blocking,
        save_progress(
            progress,
            project.id,
            DiarizePhase::Diarizing,
            EXTRACT_PROGRESS,
            DONE_PROGRESS,
            &cancelled
        ),
    );
    written?;
    let segments = segments.map_err(|error| RunError::Laravel(laravel::Error::msg(error.to_string())))?;
    segments.map_err(RunError::from)
}

/// Persists live progress inside the phase's band, throttled to one write per
/// second or per 2% jump; the same write polls the state file so a cancel
/// request stops the run at its next window.
async fn save_progress(
    mut updates: UnboundedReceiver<(u64, u64)>,
    project_id: u64,
    phase: DiarizePhase,
    from: i32,
    to: i32,
    cancelled: &AtomicBool,
) -> laravel::Result<()> {
    let mut last_write = (Instant::now(), from);
    while let Some((done, total)) = updates.recv().await {
        let progress = band_progress(from, to, done, total);
        if worth_writing(last_write.0.elapsed(), progress - last_write.1) {
            last_write = (Instant::now(), progress);
            if let Some(status) = diarization::load(project_id).await? {
                if status.state == DiarizeState::Cancelled {
                    cancelled.store(true, Ordering::Relaxed);
                    return Ok(());
                }
            }
            save_phase(project_id, phase, progress).await?;
        }
    }
    Ok(())
}

/// Maps a `(done, total)` pair into the phase's `[from, to]` progress band.
fn band_progress(from: i32, to: i32, done: u64, total: u64) -> i32 {
    let ratio = if total == 0 {
        1.0
    } else {
        (done as f64 / total as f64).clamp(0.0, 1.0)
    };
    from + ((to - from) as f64 * ratio).round() as i32
}

fn worth_writing(since_last: Duration, delta: i32) -> bool {
    since_last >= Duration::from_secs(1) || delta.abs() >= 2
}

async fn save_phase(project_id: u64, phase: DiarizePhase, progress: i32) -> laravel::Result<()> {
    diarization::save(project_id, &DiarizationStatus::running(phase, progress)).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn maps_window_counts_into_the_phase_band() {
        assert_eq!(band_progress(0, 40, 0, 10), 0);
        assert_eq!(band_progress(0, 40, 5, 10), 20);
        assert_eq!(band_progress(0, 40, 10, 10), 40);
        assert_eq!(band_progress(45, 95, 1, 4), 58);
        assert_eq!(band_progress(45, 95, 4, 4), 95);
        // no total yet: report the band's end rather than divide by zero
        assert_eq!(band_progress(45, 95, 3, 0), 95);
    }

    #[test]
    fn writes_on_a_time_or_percent_change_only() {
        assert!(!worth_writing(Duration::from_millis(200), 1));
        assert!(worth_writing(Duration::from_millis(200), 2));
        assert!(worth_writing(Duration::from_secs(1), 0));
        assert!(!worth_writing(Duration::from_millis(999), 0));
    }
}
