//! Regression guard (card t_df12c2b1): ONNX Runtime allows exactly ONE
//! environment per process, and `ort` 2.0.0-rc.15 enforces it inside
//! `EnvironmentBuilder::build` — the second `ort::init().build()` in a process
//! fails with `only one environment is allowed per process`, even after the
//! first handle was dropped.
//!
//! The queue worker is long-lived, so the auto-speaker feature has to survive
//! the whole worker sequence inside ONE process: a VAD-enabled transcribe run,
//! then diarization, then every 'Jalankan ulang' rerun after that. Before the
//! shared environment the *second* engine init always died on that error, which
//! is why diarization could never be re-run (and never ran at all once
//! anything else in the process had built an environment first).
//!
//! Model-light on purpose: CI has no 28 MB CAM++ model, so the engine legs
//! stage a garbage model and assert where the failure lands — on the model,
//! never on the process-wide environment.

#![cfg(feature = "diarization")]

use std::path::Path;

use app::jobs::Transcribe;
use app::models::Project;
use app::services::diarize;
use app::services::whisper::{WhisperLanguage, WhisperModel};
use laravel::process;
use laravel::storage;
use laravel::testing::prelude::*;
use tokio::sync::Mutex;

// Job tests write into `storage/app/projects/{id}` whose id sequence restarts
// per isolated test DB, so parallel threads clobber each other's staged files.
// Serialize like tests/project_transcriptions.rs does.
static JOB_GUARD: Mutex<()> = Mutex::const_new(());

/// The repo already tracks the fake whisper fixtures here, so the VAD leg
/// reuses them (staging is create_new: a leftover never fights a re-run).
const MODELS_DIR: &str = "storage/testing/whisper-models";

/// Trimmed whisper-cli v1.7 stderr while decoding a short clip: progress lines
/// are `\r`-padded and mix integer and decimal percents.
const PROGRESS_STDERR: &str = "\
whisper_init_from_file_with_params_no_state: loading model from 'ggml-small.bin'\n\
\rprogress = 10%\n\
\rprogress = 55.5%\n\
whisper_print_segment_callback: [00:00:01.000 --> 00:00:02.000]  Hello\n\
\rprogress = 95%\n";

/// Trimmed whisper-cli `-oj` output (offsets in milliseconds).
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

fn sequence_env() -> Application {
    app::testing::configure()
        .with_env("WHISPER_CPP_BIN", "whisper-cli")
        .with_env("WHISPER_MODELS_DIR", MODELS_DIR)
        // fail fast instead of hitting the network for the silero model
        .with_env("WHISPER_VAD_MODEL_URL", "https://example.invalid/vad.bin")
        .create()
}

fn stage(path: &str, contents: &[u8]) -> std::io::Result<()> {
    use std::io::Write;
    // create_new: a re-run over leftover fixtures never fights over them
    match std::fs::OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(mut file) => file.write_all(contents),
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
        Err(error) => Err(error),
    }
}

/// Stages the fake whisper models, the silero VAD model the VAD-enabled run
/// needs, and the CLI's JSON output where the job reads them.
fn stage_transcribe_fixtures(work_dir: &str) -> std::io::Result<()> {
    std::fs::create_dir_all(MODELS_DIR)?;
    stage(&format!("{MODELS_DIR}/ggml-small.bin"), b"fake model")?;
    stage(&format!("{MODELS_DIR}/ggml-silero-v5.1.2.bin"), b"fake vad model")?;
    std::fs::create_dir_all(work_dir)?;
    std::fs::write(format!("{work_dir}/audio.json"), WHISPER_JSON)
}

/// The engine's model: garbage bytes, so `Embedder::new` gets past the
/// environment and dies inside `commit_from_file` — the failure point both
/// runs must share.
fn stage_garbage_engine_model() -> std::path::PathBuf {
    let model = Path::new(MODELS_DIR).join("campplus_cn_en_common_200k.onnx");
    let _ = std::fs::write(&model, b"not an onnx model");
    model
}

fn remove_garbage_engine_model() {
    let _ = std::fs::remove_file(Path::new(MODELS_DIR).join("campplus_cn_en_common_200k.onnx"));
}

/// ~9 s of synthetic speech: 2 s bursts separated by 0.4 s of silence, enough
/// for the energy VAD to open embedding windows (windows need >= 1.5 s of
/// contiguous speech). No ffmpeg, no real audio file.
fn speech_samples() -> Vec<f32> {
    let mut samples = Vec::new();
    for burst in 0..5 {
        let tone = if burst % 2 == 0 { 220.0 } else { 440.0 };
        for i in 0..(2 * 16_000) {
            samples.push((i as f32 * tone / 16_000.0 * std::f32::consts::TAU).sin() * 0.4);
        }
        samples.extend(std::iter::repeat_n(0.0, (4 * 16_000) / 10));
    }
    samples
}

/// The stamped sequence: transcribe with VAD on (silero is the default) -> the
/// diarization engine init -> a second engine init ('Jalankan ulang'), all in
/// this one process. Before the shared ONNX environment the third step died
/// with `only one environment is allowed per process`.
#[laravel::test(app = sequence_env)]
async fn transcribe_with_vad_then_diarize_twice_runs_in_one_process(app: Application) -> laravel::Result<()> {
    let _guard = JOB_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let work_dir = format!("storage/app/projects/{}", project.id);
    stage_transcribe_fixtures(&work_dir)?;
    let processes = process::fake()
        .with("ffmpeg *", "")
        .with("whisper-cli *", process::result().error_output(PROGRESS_STDERR));

    // 1) The VAD leg: a full transcribe job with silero VAD enabled.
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
        process.program().to_string_lossy() == "whisper-cli" && args.iter().any(|arg| arg == "--vad")
    });

    // 2) The diarization leg, twice, in the same process.
    let model = stage_garbage_engine_model();
    let samples = speech_samples();
    let first = diarize::diarize(&samples, &model, None).expect_err("garbage model must not diarize");
    let second = diarize::diarize(&samples, &model, None).expect_err("garbage model must not diarize");
    let first = first.to_string();
    let second = second.to_string();

    assert!(
        !first.contains("only one environment"),
        "the first engine init already hit the process-wide ONNX environment: {first}"
    );
    assert!(
        !second.contains("only one environment"),
        "the rerun died on the ONNX environment instead of the model: {second}"
    );
    assert_eq!(
        first, second,
        "both runs must fail at the same point (the model), not one step earlier"
    );

    remove_garbage_engine_model();
    let _ = std::fs::remove_dir_all(&work_dir);
    Ok(())
}

/// Real engine evidence, ignored in CI (needs the 28 MB CAM++ model):
/// two full diarization runs back to back in ONE process — the 'Jalankan
/// ulang' rerun — must both succeed and agree. Run with:
/// `cargo test --test onnx_single_environment -- --ignored --nocapture`
#[test]
#[ignore = "needs storage/app/models/campplus_cn_en_common_200k.onnx (28 MB)"]
fn two_real_diarization_runs_succeed_in_one_process() {
    let model = Path::new("storage/app/models/campplus_cn_en_common_200k.onnx");
    assert!(
        model.exists(),
        "stage the model first: curl -L -o {} https://huggingface.co/welcomyou/campplus-3dspeaker-200k-onnx/resolve/main/campplus_cn_en_common_200k.onnx",
        model.display()
    );

    let samples = speech_samples();
    let first = diarize::diarize(&samples, model, None).expect("first run must succeed");
    let second = diarize::diarize(&samples, model, None).expect("rerun must succeed");

    assert!(!first.is_empty(), "the fixture must open embedding windows");
    assert_eq!(
        first, second,
        "a rerun in the same process must reproduce the first run exactly"
    );
    println!("run #1: {first:?}\nrun #2: {second:?}");
}
