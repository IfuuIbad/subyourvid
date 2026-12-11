use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use laravel::config::Section;
use laravel::queue::{Queueable, job};
use tokio::sync::mpsc::{UnboundedReceiver, unbounded_channel};

use crate::config::services::Whisper;
use crate::services::model_download::{self, DownloadError, DownloadState, DownloadStatus};
use crate::services::whisper::WhisperModel;

/// Progress state writes (and the cancel poll behind them) at most this often.
const TICK: Duration = Duration::from_millis(500);

#[derive(Queueable)]
pub struct ModelDownload {
    pub model: WhisperModel,
}

/// A large-v3 pull runs for hours on a slow link; the queue timeout is only a
/// backstop, like Transcribe's.
#[job(timeout = 2.hours())]
impl ModelDownload {
    pub async fn handle(self, config: Section<Whisper>) -> laravel::Result<()> {
        match run(self.model, &config).await {
            Ok(bytes) => Ok(model_download::save(&config, self.model, &DownloadStatus::installed(bytes)).await?),
            Err(DownloadError::Cancelled) => {
                model_download::remove_partial(&config, self.model).await;
                Ok(model_download::save(&config, self.model, &DownloadStatus::cancelled()).await?)
            }
            Err(error) => {
                model_download::save(&config, self.model, &DownloadStatus::failed(error.to_string())).await?;
                Err(error.into())
            }
        }
    }

    /// Closes the state when the attempt dies before `handle` can, e.g. on timeout.
    pub async fn failed(self, error: &laravel::Error) -> laravel::Result<()> {
        let config = laravel::config();
        let whisper = config.section::<Whisper>();
        model_download::remove_partial(whisper, self.model).await;
        model_download::save(whisper, self.model, &DownloadStatus::failed(error.to_string())).await?;
        Ok(())
    }
}

/// Downloads the model while a side task streams progress into the state file
/// and watches it for a cancel request from the API.
async fn run(model: WhisperModel, config: &Whisper) -> Result<u64, DownloadError> {
    let cancelled = AtomicBool::new(false);
    let (updates, progress) = unbounded_channel();
    let (downloaded, written) = tokio::join!(
        model_download::download(config, model, &cancelled, updates),
        save_progress(progress, config, model, &cancelled),
    );
    written?;
    downloaded
}

/// Persists live progress, throttled to one write per `TICK`; the same tick
/// polls the state file so a cancel request stops the download mid-stream.
async fn save_progress(
    mut updates: UnboundedReceiver<(u64, u64)>,
    config: &Whisper,
    model: WhisperModel,
    cancelled: &AtomicBool,
) -> Result<(), DownloadError> {
    let started = Instant::now();
    let mut last_tick: Option<Instant> = None;
    while let Some((downloaded, total)) = updates.recv().await {
        let now = Instant::now();
        if last_tick.is_none_or(|tick| now.duration_since(tick) >= TICK) {
            last_tick = Some(now);
            if let Some(status) = model_download::load(config, model).await? {
                if status.state == DownloadState::Cancelled {
                    cancelled.store(true, Ordering::Relaxed);
                    return Ok(());
                }
            }
            let seconds = started.elapsed().as_secs().max(1);
            let status = DownloadStatus::progress(downloaded, total, downloaded / seconds);
            model_download::save(config, model, &status).await?;
        }
    }
    Ok(())
}
