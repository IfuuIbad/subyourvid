use std::path::Path;

use laravel::config::Section;
use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::config::services::Whisper;
use crate::http::handlers::project_subtitles::{save_document, subtitle_path};
use crate::models::Project;
use crate::services::whisper::{self, WhisperError, WhisperModel};
use crate::support::subtitle::frame::Fps;
use crate::support::transcription::{self, TranscriptionState, TranscriptionStatus};

#[derive(Queueable)]
pub struct Transcribe {
    pub project: Project,
    pub model: WhisperModel,
}

#[job]
impl Transcribe {
    pub async fn handle(self, config: Section<Whisper>) -> laravel::Result<()> {
        match run(&self.project, self.model, &config).await {
            Ok(()) => {
                transcription::save(
                    self.project.id,
                    &TranscriptionStatus::at(TranscriptionState::Done, 100, self.model),
                )
                .await
            }
            Err(error) => {
                transcription::save(
                    self.project.id,
                    &TranscriptionStatus::failed(self.model, error.to_string()),
                )
                .await?;
                Err(error)
            }
        }
    }
}

/// Extract audio, transcribe it, then save the built document through the doc
/// API path so the subtitle endpoint serves it immediately.
async fn run(project: &Project, model: WhisperModel, config: &Whisper) -> laravel::Result<()> {
    save_status(project.id, model, TranscriptionState::Running, 5).await?;
    let fps = Fps::new(
        project.fps_num.try_into().map_err(|_| WhisperError::InvalidFrameRate)?,
        project.fps_den.try_into().map_err(|_| WhisperError::InvalidFrameRate)?,
    )
    .ok_or(WhisperError::InvalidFrameRate)?;
    let work_dir = Path::new("storage/app/projects").join(project.id.to_string());
    let wav = work_dir.join("audio.wav");
    whisper::extract_wav(Path::new(&project.video_path), &wav)?;
    save_status(project.id, model, TranscriptionState::Running, 25).await?;
    let segments = whisper::transcribe(config, model, &wav, &fps)?;
    save_status(project.id, model, TranscriptionState::Running, 85).await?;
    save_document(project.id, &whisper::build_document(fps, segments)).await?;

    let mut project = project.clone();
    let subtitle_doc_path = subtitle_path(project.id);
    update!(project { subtitle_doc_path }).await?;
    Ok(())
}

async fn save_status(
    project_id: u64,
    model: WhisperModel,
    state: TranscriptionState,
    progress: i32,
) -> laravel::Result<()> {
    transcription::save(project_id, &TranscriptionStatus::at(state, progress, model)).await
}
