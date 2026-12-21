use std::path::Path;

use app::config::services::Whisper;
use app::jobs::Transcribe;
use app::models::Project;
use app::services::whisper::{self, NoiseSettings, WhisperDevice, WhisperLanguage, WhisperModel};
use app::support::subtitle::frame::Fps;
use app::support::transcription::{self, TranscriptionPhase, TranscriptionState, TranscriptionStatus};
use laravel::model::update;
use laravel::process;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::json;
use tokio::sync::Mutex;

// Job tests write into `storage/app/projects/{id}` whose id sequence restarts
// per isolated test DB, so parallel threads clobber each other's staged files.
// Serialize like tests/export_video.rs does.
static JOB_GUARD: Mutex<()> = Mutex::const_new(());

// Trimmed whisper-cli v1.7 stderr while decoding a short clip: progress lines
// are `\r`-padded and mix integer and decimal percents.
const PROGRESS_STDERR: &str = "\
whisper_init_from_file_with_params_no_state: loading model from 'ggml-small.bin'\n\
\rprogress = 10%\n\
\rprogress = 55.5%\n\
whisper_print_segment_callback: [00:00:01.000 --> 00:00:02.000]  Hello\n\
\rprogress = 95%\n";

// Trimmed whisper-cli `-oj` output (offsets in milliseconds) for PROGRESS_STDERR.
const WHISPER_JSON: &str = r#"{
    "systeminfo": "test",
    "result": { "language": "en" },
    "transcription": [
        {
            "timestamps": { "from": "00:00:00,000", "to": "00:00:02,000" },
            "offsets": { "from": 0, "to": 2000 },
            "text": " Hello there everyone",
            "tokens": []
        }
    ]
}"#;

fn whisper_env() -> Application {
    whisper_env_in("storage/testing/whisper-models")
}

/// Separate models dir so tests that stage/delete the silero file never race.
fn whisper_env_vad_off() -> Application {
    whisper_env_in("storage/testing/whisper-models-vadoff")
}

fn whisper_env_in(models_dir: &str) -> Application {
    app::testing::configure()
        // pin the program name so the process fake pattern matches regardless
        // of which whisper install `.env` points at
        .with_env("WHISPER_CPP_BIN", "whisper-cli")
        .with_env("WHISPER_MODELS_DIR", models_dir)
        // fail fast instead of hitting the network when a test forgets to
        // stage the silero VAD model
        .with_env("WHISPER_VAD_MODEL_URL", "https://example.invalid/vad.bin")
        .create()
}

fn stage_file(path: &str, contents: &[u8]) -> std::io::Result<()> {
    use std::io::Write;
    // create_new: parallel tests staging the same fixture never fight over it
    match std::fs::OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(mut file) => file.write_all(contents),
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
        Err(error) => Err(error),
    }
}

fn stage_models_and_output(models_dir: &str, work_dir: &str) -> std::io::Result<()> {
    std::fs::create_dir_all(models_dir)?;
    stage_file(&format!("{models_dir}/ggml-small.bin"), b"fake model")?;
    stage_file(&format!("{models_dir}/ggml-silero-v5.1.2.bin"), b"fake vad model")?;
    std::fs::create_dir_all(work_dir)?;
    std::fs::write(format!("{work_dir}/audio.json"), WHISPER_JSON)
}

#[laravel::test]
async fn transcribing_a_project_queues_the_transcribe_job(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small" }))
        .await;
    response.assert_status(202);

    assert!(response.json()["jobId"].is_string());
    response.assert_json(json!({ "model": "small" }));
    queue.assert_pushed_where::<Transcribe>(|job| job.project.id == project.id && job.model == WhisperModel::Small);
    app.assert_database_has("projects", json!({ "id": project.id, "whisper_model": "small" }))
        .await;
    disk.assert_exists(&format!("projects/{}/transcription.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn transcribe_falls_back_to_the_projects_saved_model(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let mut project = Project::factory().create().await?;
    update!(project {
        whisper_model: WhisperModel::Base
    })
    .await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);

    queue.assert_pushed_where::<Transcribe>(|job| job.model == WhisperModel::Base);
    Ok(())
}

#[laravel::test]
async fn transcribe_rejects_unknown_models(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "huge" }))
        .await
        .assert_status(422);

    queue.assert_nothing_pushed();
    Ok(())
}

#[laravel::test]
async fn transcribe_rejects_unknown_languages(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small", "language": "fr" }))
        .await
        .assert_status(422);

    queue.assert_nothing_pushed();
    Ok(())
}

#[laravel::test]
async fn transcribing_persists_the_chosen_language(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small", "language": "id" }))
        .await;
    response.assert_status(202);
    response.assert_json(json!({ "model": "small", "language": "id" }));

    queue.assert_pushed_where::<Transcribe>(|job| job.language == WhisperLanguage::Id);
    app.assert_database_has("projects", json!({ "id": project.id, "whisper_language": "id" }))
        .await;
    let status = transcription::load(project.id).await?.unwrap();
    assert_eq!(status.language, WhisperLanguage::Id);
    Ok(())
}

#[laravel::test]
async fn transcribe_falls_back_to_the_projects_saved_language(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let mut project = Project::factory().create().await?;
    update!(project {
        whisper_language: Some(WhisperLanguage::En)
    })
    .await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);

    queue.assert_pushed_where::<Transcribe>(|job| job.language == WhisperLanguage::En);
    Ok(())
}

#[laravel::test]
async fn transcribe_status_reports_progress(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/transcribe", project.id);
    app.get(&url).await.assert_status(404);
    transcription::save(
        project.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            40,
            WhisperModel::Small,
            WhisperLanguage::Auto,
        ),
    )
    .await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "running", "progress": 40, "model": "small" }));

    transcription::save(
        project.id,
        &TranscriptionStatus::failed(WhisperModel::Small, WhisperLanguage::Auto, "boom"),
    )
    .await?;
    app.get(&url)
        .await
        .assert_ok()
        .assert_json(json!({ "state": "error", "progress": 100, "error": "boom" }));
    Ok(())
}

#[laravel::test]
async fn transcribe_status_labels_the_running_phase(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/transcribe", project.id);

    for (phase, percent) in [
        (TranscriptionPhase::Extracting, 0),
        (TranscriptionPhase::Transcribing, 43),
        (TranscriptionPhase::Parsing, 95),
    ] {
        transcription::save(
            project.id,
            &TranscriptionStatus::running(phase, percent, WhisperModel::Small, WhisperLanguage::Auto),
        )
        .await?;
        app.get(&url).await.assert_ok().assert_json(json!({
            "state": "running",
            "progress": percent,
            "phase": match phase {
                TranscriptionPhase::Extracting => "extracting",
                TranscriptionPhase::Transcribing => "transcribing",
                TranscriptionPhase::Parsing => "parsing",
            },
        }));
    }
    Ok(())
}

#[laravel::test]
async fn transcribe_failed_hook_closes_a_running_state_file(_app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            25,
            WhisperModel::Small,
            WhisperLanguage::Auto,
        ),
    )
    .await?;

    // The worker's timeout death lands in `failed` with a JobTimedOut error.
    Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    }
    .failed(&laravel::Error::msg("the job ran longer than its timeout of 2h"))
    .await?;

    let status = transcription::load(project.id).await?.unwrap();
    assert_eq!(status.state, TranscriptionState::Error);
    assert_eq!(status.progress, 100);
    assert!(status.error.unwrap().contains("timeout"));
    Ok(())
}

#[laravel::test]
async fn a_timed_out_transcribe_job_ends_in_error_not_running(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/transcribe", project.id);
    // The stuck state from the bug report: running at 25% with the job dead.
    transcription::save(
        project.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            25,
            WhisperModel::Small,
            WhisperLanguage::Auto,
        ),
    )
    .await?;

    Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    }
    .failed(&laravel::Error::msg("the job ran longer than its timeout of 2h"))
    .await?;

    let response = app.get(&url).await;
    response.assert_ok();
    let body = response.json();
    assert_eq!(body["state"], "error");
    assert_eq!(body["progress"], 100);
    assert!(body["error"].as_str().unwrap().contains("timeout"));
    Ok(())
}

#[laravel::test]
async fn a_failing_transcribe_attempt_ends_in_error_not_running(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    // Invalid frame rate fails the attempt before ffmpeg is ever invoked.
    update!(project { fps_num: 0 }).await?;
    transcription::save(
        project.id,
        &TranscriptionStatus::at(
            TranscriptionState::Running,
            5,
            WhisperModel::Small,
            WhisperLanguage::Auto,
        ),
    )
    .await?;

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    })
    .await
    .assert_failed();

    let status = transcription::load(project.id).await?.unwrap();
    assert_eq!(status.state, TranscriptionState::Error);
    assert!(status.error.is_some());
    Ok(())
}

#[laravel::test]
async fn whisper_progress_percents_stream_in_order_from_stderr(_app: Application) -> laravel::Result<()> {
    let config = Whisper {
        bin: "whisper-cli".to_string(),
        models_dir: "storage/testing/whisper-models".to_string(),
        model_base_url: "https://example.invalid".to_string(),
        vad_model_url: "https://example.invalid/vad.bin".to_string(),
    };
    let work_dir = "storage/testing/whisper-progress";
    stage_models_and_output("storage/testing/whisper-models", work_dir)?;
    let _processes = process::fake().with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    let (percents, mut updates) = tokio::sync::mpsc::unbounded_channel();
    let segments = whisper::transcribe(
        &config,
        WhisperModel::Small,
        WhisperLanguage::Auto,
        WhisperDevice::Gpu,
        Path::new(work_dir).join("audio.wav").as_path(),
        &Fps::integer(30).unwrap(),
        &NoiseSettings::default(),
        None,
        percents,
    )
    .await?;
    let mut seen = Vec::new();
    while let Some(percent) = updates.recv().await {
        seen.push(percent);
    }

    assert_eq!(seen, vec![10.0, 55.5, 95.0]);
    assert_eq!(segments.len(), 1);
    assert_eq!(segments[0].text, "Hello there everyone");
    let _ = std::fs::remove_dir_all(work_dir);
    Ok(())
}

#[laravel::test(app = whisper_env)]
async fn the_transcribe_job_persists_live_progress_through_its_phases(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    // The faked CLI writes no files: stage the model marker and its JSON output
    // where the job looks for them.
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_models_and_output("storage/testing/whisper-models", &work_dir)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Id,
    })
    .await
    .assert_succeeded();

    processes.assert_ran_where(|process| process.program().to_string_lossy() == "ffmpeg");
    processes.assert_ran_where(|process| {
        process.program().to_string_lossy() == "whisper-cli"
            && process
                .arguments()
                .iter()
                .any(|arg| arg.to_string_lossy() == "--language")
    });
    // Live percents land in the shared status file, which the final writes
    // close out at parsing -> done.
    let status = transcription::load(project.id).await?.unwrap();
    assert_eq!(status.state, TranscriptionState::Done);
    assert_eq!(status.progress, 100);
    assert_eq!(status.phase, None);
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}

#[laravel::test]
async fn transcribing_persists_the_noise_settings(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({
            "model": "small",
            "vadEnabled": false,
            "vadThreshold": 0.25,
            "noSpeechThreshold": 0.8,
            "denoise": true
        }))
        .await;
    response.assert_status(202);
    response.assert_json(json!({
        "noise": {
            "vadEnabled": false,
            "vadThreshold": 0.25,
            "noSpeechThreshold": 0.8,
            "denoise": true
        }
    }));

    let project = Project::find_or_fail(project.id).await?;
    let noise = project.noise_settings();
    assert_eq!(
        noise,
        NoiseSettings {
            vad_enabled: false,
            vad_threshold: 0.25,
            no_speech_threshold: 0.8,
            denoise: true,
        }
    );
    queue.assert_pushed_where::<Transcribe>(|job| job.project.noise_settings() == noise);
    Ok(())
}

#[laravel::test]
async fn noise_settings_fall_back_to_the_projects_saved_values(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let mut project = Project::factory().create().await?;
    let saved = NoiseSettings {
        vad_enabled: false,
        vad_threshold: 0.3,
        no_speech_threshold: 0.9,
        denoise: true,
    };
    update!(project {
        vad_enabled: saved.vad_enabled,
        vad_threshold: saved.vad_threshold,
        no_speech_threshold: saved.no_speech_threshold,
        denoise: saved.denoise
    })
    .await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);

    queue.assert_pushed_where::<Transcribe>(|job| job.project.noise_settings() == saved);
    Ok(())
}

#[laravel::test]
async fn transcribing_persists_the_device_choice(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small", "device": "cpu" }))
        .await;
    response.assert_status(202);
    response.assert_json(json!({ "device": "cpu" }));

    let project = Project::find_or_fail(project.id).await?;
    assert_eq!(project.device(), WhisperDevice::Cpu);
    queue.assert_pushed_where::<Transcribe>(|job| job.project.device() == WhisperDevice::Cpu);
    Ok(())
}

#[laravel::test]
async fn device_choice_defaults_to_gpu_and_falls_back_to_the_saved_value(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);
    queue.assert_pushed_where::<Transcribe>(|job| job.project.device() == WhisperDevice::Gpu);

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "device": "cpu" }))
        .await
        .assert_status(202);
    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({}))
        .await
        .assert_status(202);
    queue.assert_pushed_where::<Transcribe>(|job| job.project.device() == WhisperDevice::Cpu);
    Ok(())
}

#[laravel::test]
async fn transcribe_rejects_out_of_range_thresholds(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    for body in [
        json!({ "vadThreshold": 1.5 }),
        json!({ "vadThreshold": -0.1 }),
        json!({ "noSpeechThreshold": 2.0 }),
        json!({ "noSpeechThreshold": -1.0 }),
    ] {
        app.post(format!("/api/projects/{}/transcribe", project.id))
            .json(&body)
            .await
            .assert_status(422);
    }
    queue.assert_nothing_pushed();
    Ok(())
}

#[laravel::test(app = whisper_env)]
async fn the_transcribe_job_passes_the_vad_and_denoise_flags_to_the_tools(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        vad_threshold: 0.25,
        no_speech_threshold: 0.8,
        denoise: true
    })
    .await?;
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_models_and_output("storage/testing/whisper-models", &work_dir)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    })
    .await
    .assert_succeeded();

    processes.assert_ran_where(|process| {
        let args: Vec<String> = process
            .arguments()
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect();
        args.windows(2)
            .any(|pair| pair[0] == "-af" && pair[1] == "afftdn=nr=12:tn=1")
    });
    processes.assert_ran_where(|process| {
        let args: Vec<String> = process
            .arguments()
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect();
        process.program().to_string_lossy() == "whisper-cli"
            && args.iter().any(|arg| arg == "--vad")
            && args
                .windows(2)
                .any(|pair| pair[0] == "--vad-model" && pair[1].ends_with("ggml-silero-v5.1.2.bin"))
            && args.windows(2).any(|pair| pair[0] == "-vt" && pair[1] == "0.25")
            && args.windows(2).any(|pair| pair[0] == "-nth" && pair[1] == "0.8")
    });
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}

#[laravel::test(app = whisper_env)]
async fn the_transcribe_job_passes_no_gpu_when_the_device_is_cpu(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        whisper_device: Some(WhisperDevice::Cpu)
    })
    .await?;
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_models_and_output("storage/testing/whisper-models", &work_dir)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    })
    .await
    .assert_succeeded();

    processes.assert_ran_where(|process| {
        process.program().to_string_lossy() == "whisper-cli" && process.arguments().iter().any(|arg| arg == "-ng")
    });
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}

#[laravel::test]
async fn transcribing_persists_the_keywords(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let project = Project::factory().create().await?;

    let response = app
        .post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "model": "small", "keywords": "SuperVOOC, GadgetGaul" }))
        .await;
    response.assert_status(202);
    response.assert_json(json!({ "keywords": "SuperVOOC, GadgetGaul" }));

    let project = Project::find_or_fail(project.id).await?;
    assert_eq!(project.keywords.as_deref(), Some("SuperVOOC, GadgetGaul"));
    queue.assert_pushed_where::<Transcribe>(|job| job.project.keywords.as_deref() == Some("SuperVOOC, GadgetGaul"));
    Ok(())
}

#[laravel::test]
async fn blank_or_omitted_keywords_keep_the_projects_saved_list(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let queue = queue::fake();
    let mut project = Project::factory().create().await?;
    update!(project {
        keywords: Some("Wawancara Ep.12".to_string())
    })
    .await?;

    app.post(format!("/api/projects/{}/transcribe", project.id))
        .json(json!({ "keywords": "   " }))
        .await
        .assert_status(202);

    queue.assert_pushed_where::<Transcribe>(|job| job.project.keywords.as_deref() == Some("Wawancara Ep.12"));
    Ok(())
}

#[laravel::test(app = whisper_env)]
async fn the_transcribe_job_appends_keywords_to_the_indonesian_prompt(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        keywords: Some("SuperVOOC".to_string())
    })
    .await?;
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_models_and_output("storage/testing/whisper-models", &work_dir)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Id,
    })
    .await
    .assert_succeeded();

    processes.assert_ran_where(|process| {
        let args: Vec<String> = process
            .arguments()
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect();
        process.program().to_string_lossy() == "whisper-cli"
            && args
                .windows(2)
                .any(|pair| pair[0] == "--prompt" && pair[1].contains("Kata kunci: SuperVOOC."))
    });
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}

#[laravel::test(app = whisper_env_vad_off)]
async fn vad_off_runs_the_tools_on_the_plain_path(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project {
        vad_enabled: false,
        denoise: false
    })
    .await?;
    let models_dir = "storage/testing/whisper-models-vadoff";
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_models_and_output(models_dir, &work_dir)?;
    // no VAD model on disk: the job must neither fetch nor pass one
    let vad_model = format!("{models_dir}/ggml-silero-v5.1.2.bin");
    std::fs::remove_file(&vad_model)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    app.job(Transcribe {
        project: project.clone(),
        model: WhisperModel::Small,
        language: WhisperLanguage::Auto,
    })
    .await
    .assert_succeeded();

    processes.assert_ran_where(|process| {
        let args: Vec<String> = process
            .arguments()
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect();
        process.program().to_string_lossy() == "whisper-cli"
            && !args.iter().any(|arg| arg == "--vad")
            && !args.iter().any(|arg| arg == "--vad-model")
    });
    processes.assert_ran_where(|process| {
        let args: Vec<String> = process
            .arguments()
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect();
        process.program().to_string_lossy() == "ffmpeg" && !args.iter().any(|arg| arg == "-af")
    });
    assert!(!std::path::Path::new(&vad_model).exists());
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}
