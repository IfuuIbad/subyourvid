use std::path::Path;
use std::time::{Duration, Instant};

use laravel::config::Section;
use laravel::model::update;
use laravel::queue::{Queueable, job};
use tokio::sync::mpsc::{UnboundedReceiver, unbounded_channel};

use crate::config::services::Whisper;
use crate::http::handlers::project_subtitles::{save_document, subtitle_path};
use crate::models::Project;
use crate::services::whisper::{WhisperError, WhisperLanguage, WhisperModel};
use crate::services::{model_download, whisper};
use crate::support::subtitle::frame::Fps;
use crate::support::transcription::{self, TranscriptionPhase, TranscriptionState, TranscriptionStatus};

/// Overall progress bands: 0-5% extract audio, 5-95% whisper inference,
/// 95-100% build the subtitle document.
const EXTRACT_PROGRESS: i32 = 5;
const PARSE_PROGRESS: i32 = 95;

#[derive(Queueable)]
pub struct Transcribe {
    pub project: Project,
    pub model: WhisperModel,
    pub language: WhisperLanguage,
}

/// The queue timeout is a backstop; a healthy run closes the state through
/// `handle` long before it. Transcription easily outlives the 60s default, which
/// killed jobs mid-run and left `state=running` behind. A timeout drops the run
/// future, which kills the streaming whisper child before `failed` closes the
/// state. `tries` gives a run one retry past a transient failure (an ffmpeg
/// hiccup, a Windows file-lock flake) before `failed` records it for good.
#[job(timeout = 2.hours(), tries = 2, backoff = 30.seconds())]
impl Transcribe {
    pub async fn handle(self, config: Section<Whisper>) -> laravel::Result<()> {
        match run(&self.project, self.model, self.language, &config).await {
            Ok(gpu_fallback) => {
                transcription::save(
                    self.project.id,
                    &TranscriptionStatus::at(TranscriptionState::Done, 100, self.model, self.language)
                        .with_gpu_fallback(gpu_fallback),
                )
                .await
            }
            Err(error) => {
                transcription::save(
                    self.project.id,
                    &TranscriptionStatus::failed(self.model, self.language, error.to_string()),
                )
                .await?;
                Err(error)
            }
        }
    }

    /// Closes the state when the attempt dies before `handle` can, e.g. on timeout.
    pub async fn failed(self, error: &laravel::Error) -> laravel::Result<()> {
        transcription::save(
            self.project.id,
            &TranscriptionStatus::failed(self.model, self.language, error.to_string()),
        )
        .await
    }
}

/// Extract audio, transcribe it, then save the built document through the doc
/// API path so the subtitle endpoint serves it immediately.
async fn run(
    project: &Project,
    model: WhisperModel,
    language: WhisperLanguage,
    config: &Whisper,
) -> laravel::Result<bool> {
    let requested_device = project.device();
    let device = whisper::effective_device(requested_device);
    let timing = RunTiming {
        audio_duration_secs: transcription::audio_duration_secs(
            project.duration_frames,
            project.fps_num,
            project.fps_den,
        ),
        started_at_ms: transcription::now_ms(),
        gpu_fallback: requested_device != device,
    };
    save_phase(project.id, model, language, TranscriptionPhase::Extracting, 0, &timing).await?;
    let fps = Fps::new(
        project.fps_num.try_into().map_err(|_| WhisperError::InvalidFrameRate)?,
        project.fps_den.try_into().map_err(|_| WhisperError::InvalidFrameRate)?,
    )
    .ok_or(WhisperError::InvalidFrameRate)?;
    let work_dir = Path::new("storage/app/projects").join(project.id.to_string());
    let wav = work_dir.join("audio.wav");
    let noise = project.noise_settings();
    whisper::extract_wav(Path::new(&project.video_path), &wav, noise.denoise).await?;
    // VAD needs the small silero model; fetch it inline when missing (2 MB, fast).
    if noise.vad_enabled {
        model_download::ensure_vad_model(config).await?;
    }
    save_phase(
        project.id,
        model,
        language,
        TranscriptionPhase::Transcribing,
        EXTRACT_PROGRESS,
        &timing,
    )
    .await?;
    // whisper streams percents into the channel while `save_progress` persists
    // them; both futures end together when the whisper run closes the channel.
    let (percents, updates) = unbounded_channel();
    let (segments, written) = tokio::join!(
        whisper::transcribe(
            config,
            model,
            language,
            device,
            &wav,
            &fps,
            &noise,
            project.keywords.as_deref(),
            percents,
        ),
        save_progress(updates, project.id, model, language, &timing),
    );
    let segments = segments?;
    written?;
    save_phase(
        project.id,
        model,
        language,
        TranscriptionPhase::Parsing,
        PARSE_PROGRESS,
        &timing,
    )
    .await?;
    save_document(project.id, &whisper::build_document(fps, segments)).await?;

    let mut project = project.clone();
    let subtitle_doc_path = subtitle_path(project.id);
    update!(project { subtitle_doc_path }).await?;
    Ok(timing.gpu_fallback)
}

/// Persists live inference percent, throttled to a write per second or per 2%
/// jump so a chatty whisper cannot storm transcription.json.
async fn save_progress(
    mut updates: UnboundedReceiver<f32>,
    project_id: u64,
    model: WhisperModel,
    language: WhisperLanguage,
    timing: &RunTiming,
) -> laravel::Result<()> {
    let mut last_write = (Instant::now(), EXTRACT_PROGRESS);
    while let Some(percent) = updates.recv().await {
        let progress = transcribing_progress(percent);
        if worth_writing(last_write.0.elapsed(), progress - last_write.1) {
            save_phase(
                project_id,
                model,
                language,
                TranscriptionPhase::Transcribing,
                progress,
                timing,
            )
            .await?;
            last_write = (Instant::now(), progress);
        }
    }
    Ok(())
}

/// whisper's own 0-100% fills the transcribing band of the overall bar.
fn transcribing_progress(percent: f32) -> i32 {
    EXTRACT_PROGRESS + (percent.clamp(0.0, 100.0) * 0.9).round() as i32
}

fn worth_writing(since_last: Duration, delta: i32) -> bool {
    since_last >= Duration::from_secs(1) || delta.abs() >= 2
}

/// The run's audio length and wall-clock start, threaded through every phase
/// write so the client can compute an estimate once whisper's own percent goes quiet.
struct RunTiming {
    audio_duration_secs: Option<f64>,
    started_at_ms: u64,
    gpu_fallback: bool,
}

async fn save_phase(
    project_id: u64,
    model: WhisperModel,
    language: WhisperLanguage,
    phase: TranscriptionPhase,
    progress: i32,
    timing: &RunTiming,
) -> laravel::Result<()> {
    transcription::save(
        project_id,
        &TranscriptionStatus::running(phase, progress, model, language)
            .with_timing(timing.audio_duration_secs, timing.started_at_ms)
            .with_gpu_fallback(timing.gpu_fallback),
    )
    .await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn maps_whisper_percents_into_the_transcribing_band() {
        assert_eq!(transcribing_progress(0.0), 5);
        assert_eq!(transcribing_progress(10.0), 14);
        assert_eq!(transcribing_progress(55.5), 55);
        assert_eq!(transcribing_progress(100.0), 95);
        assert_eq!(transcribing_progress(-5.0), 5);
        assert_eq!(transcribing_progress(150.0), 95);
    }

    #[test]
    fn writes_on_a_time_or_percent_change_only() {
        assert!(!worth_writing(Duration::from_millis(200), 1));
        assert!(worth_writing(Duration::from_millis(200), 2));
        assert!(worth_writing(Duration::from_secs(1), 0));
        assert!(!worth_writing(Duration::from_millis(999), 0));
    }
}
