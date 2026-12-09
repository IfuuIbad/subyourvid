use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::jobs::Transcribe;
use crate::models::Project;
use crate::services::whisper::WhisperModel;
use crate::support::transcription::{self, TranscriptionState, TranscriptionStatus};

#[laravel::input]
#[validate(anyone)]
pub struct TranscribeProject {
    model: Option<String>,
}

/// Queue a transcription run for the project.
pub async fn store(
    project: Project,
    Valid(input): Valid<TranscribeProject>,
) -> laravel::Result<(StatusCode, Json<Value>)> {
    let model = match input.model {
        Some(name) => match name.parse::<WhisperModel>() {
            Ok(model) => model,
            Err(error) => invalid!("model" => error),
        },
        None => project.whisper_model,
    };
    let mut project = project;
    update!(project { whisper_model: model }).await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::at(TranscriptionState::Queued, 0, model),
    )
    .await?;
    let job_id = Transcribe { project, model }.dispatch().await?;
    Ok((
        StatusCode::ACCEPTED,
        Json(json!({ "jobId": job_id, "model": model.as_str() })),
    ))
}

/// Report the current run: queued, running, done, or error, with a progress percent.
pub async fn show(project: Project) -> laravel::Result<Json<TranscriptionStatus>> {
    let status = transcription::load(project.id).await?.or_abort(404)?;
    Ok(Json(status))
}
