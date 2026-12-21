use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::jobs::Transcribe;
use crate::models::Project;
use crate::services::whisper::{NoiseSettings, WhisperDevice, WhisperLanguage, WhisperModel};
use crate::support::transcription::{self, TranscriptionState, TranscriptionStatus};

#[laravel::input]
#[serde(rename_all = "camelCase")]
#[validate(anyone)]
pub struct TranscribeProject {
    model: Option<String>,
    language: Option<String>,
    vad_enabled: Option<bool>,
    vad_threshold: Option<f64>,
    no_speech_threshold: Option<f64>,
    denoise: Option<bool>,
    device: Option<String>,
    /// Proper nouns/brands/names for this project; blank or
    /// omitted keeps the project's previously saved list.
    keywords: Option<String>,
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
    let language = match input.language {
        Some(name) => match name.parse::<WhisperLanguage>() {
            Ok(language) => language,
            Err(error) => invalid!("language" => error),
        },
        None => project.whisper_language.unwrap_or_default(),
    };
    for (field, value) in [
        ("vadThreshold", input.vad_threshold),
        ("noSpeechThreshold", input.no_speech_threshold),
    ] {
        if value.is_some_and(|value| !(0.0..=1.0).contains(&value)) {
            invalid!(field => format!("{field} must be between 0 and 1"));
        }
    }
    // missing noise/device fields keep the project's saved values, like model/language
    let saved = project.noise_settings();
    let noise = NoiseSettings {
        vad_enabled: input.vad_enabled.unwrap_or(saved.vad_enabled),
        vad_threshold: input.vad_threshold.unwrap_or(saved.vad_threshold),
        no_speech_threshold: input.no_speech_threshold.unwrap_or(saved.no_speech_threshold),
        denoise: input.denoise.unwrap_or(saved.denoise),
    };
    let device = match input.device {
        Some(name) => match name.parse::<WhisperDevice>() {
            Ok(device) => device,
            Err(error) => invalid!("device" => error),
        },
        None => project.device(),
    };
    // blank or omitted keywords keep the project's saved list, like model/language
    let keywords = input
        .keywords
        .filter(|value| !value.trim().is_empty())
        .or_else(|| project.keywords.clone())
        .unwrap_or_default();
    let mut project = project;
    update!(project {
        whisper_model: model,
        whisper_language: Some(language),
        vad_enabled: noise.vad_enabled,
        vad_threshold: noise.vad_threshold,
        no_speech_threshold: noise.no_speech_threshold,
        denoise: noise.denoise,
        whisper_device: Some(device),
        keywords: Some(keywords.clone())
    })
    .await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::at(TranscriptionState::Queued, 0, model, language).with_timing(
            transcription::audio_duration_secs(project.duration_frames, project.fps_num, project.fps_den),
            transcription::now_ms(),
        ),
    )
    .await?;
    let job_id = Transcribe {
        project,
        model,
        language,
    }
    .dispatch()
    .await?;
    Ok((
        StatusCode::ACCEPTED,
        Json(json!({
            "jobId": job_id,
            "model": model.as_str(),
            "language": language.as_str(),
            "noise": noise,
            "device": device.as_str(),
            "keywords": keywords,
        })),
    ))
}

/// Report the current run: queued, running, done, or error, with a progress percent.
pub async fn show(project: Project) -> laravel::Result<Json<TranscriptionStatus>> {
    let status = transcription::load(project.id).await?.or_abort(404)?;
    Ok(Json(status))
}
