use std::io::{Read, Write};
use std::net::TcpListener;
use std::sync::OnceLock;

use app::config::services::Whisper;
use app::jobs::ModelDownload;
use app::services::model_download::{self, DownloadState, DownloadStatus, partial_path};
use app::services::whisper::WhisperModel;
use laravel::queue;
use laravel::storage;
use laravel::testing::prelude::*;

const MODELS_DIR: &str = "storage/testing/model-downloads";

/// Minimal HTTP server answering each model's file with a canned body: tiny
/// installs cleanly, base truncates mid-body, small trickles so a cancel can
/// land between chunks. Fixed port so the app factory can name it in an env.
fn model_server() -> &'static str {
    static SERVER: OnceLock<String> = OnceLock::new();
    SERVER.get_or_init(|| {
        let listener = TcpListener::bind("127.0.0.1:48271").expect("model server port");
        std::thread::spawn(move || {
            for stream in listener.incoming() {
                let Ok(mut stream) = stream else { continue };
                std::thread::spawn(move || serve(&mut stream));
            }
        });
        "http://127.0.0.1:48271".to_string()
    })
}

fn serve(stream: &mut std::net::TcpStream) {
    let mut request = Vec::new();
    let mut buffer = [0u8; 1024];
    while !request.windows(4).any(|window| window == b"\r\n\r\n") {
        let Ok(read) = stream.read(&mut buffer) else { return };
        if read == 0 {
            return;
        }
        request.extend_from_slice(&buffer[..read]);
    }
    let request = String::from_utf8_lossy(&request);
    let path = request.split_whitespace().nth(1).unwrap_or("");
    let header = |length: u64| format!("HTTP/1.1 200 OK\r\ncontent-length: {length}\r\nconnection: close\r\n\r\n");
    match path {
        "/ggml-tiny.bin" => {
            let body = vec![b't'; 200_000];
            let _ = stream.write_all(header(body.len() as u64).as_bytes());
            let _ = stream.write_all(&body);
        }
        "/ggml-base.bin" => {
            let _ = stream.write_all(header(1_000_000).as_bytes());
            let _ = stream.write_all(&vec![b'b'; 100_000]);
        }
        "/ggml-small.bin" => {
            let _ = stream.write_all(header(1_000_000).as_bytes());
            for _ in 0..20 {
                if stream.write_all(&vec![b's'; 50_000]).is_err() {
                    return;
                }
                let _ = stream.flush();
                std::thread::sleep(std::time::Duration::from_millis(10));
            }
        }
        "/ggml-silero-v5.1.2.bin" => {
            let body = vec![b'v'; 10_000];
            let _ = stream.write_all(header(body.len() as u64).as_bytes());
            let _ = stream.write_all(&body);
        }
        _ => {
            let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\ncontent-length: 0\r\nconnection: close\r\n\r\n");
        }
    }
}

fn model_env() -> Application {
    app::testing::configure()
        .with_env("WHISPER_CPP_BIN", "whisper-cli")
        .with_env("WHISPER_MODELS_DIR", MODELS_DIR)
        .with_env("WHISPER_MODEL_BASE_URL", model_server())
        .create()
}

fn config() -> Whisper {
    Whisper {
        bin: "whisper-cli".to_string(),
        models_dir: MODELS_DIR.to_string(),
        model_base_url: model_server().to_string(),
        vad_model_url: format!("{}/ggml-silero-v5.1.2.bin", model_server()),
    }
}

/// Drops the model's state, partial, and installed files so `npm run check`
/// stays green after the suite (the formatter scans the whole tree).
fn cleanup(model: WhisperModel) {
    let config = config();
    let _ = std::fs::remove_file(format!("{MODELS_DIR}/{}.downloading.json", model.as_str()));
    let _ = std::fs::remove_file(model_download::partial_path(&config, model));
    let _ = std::fs::remove_file(model_download::target_path(&config, model));
}

/// Its own dir and app factory so the default/uninstall/repair guard tests
/// below never race the download/cancel tests above over the same model file.
const MODELS_DIR_2: &str = "storage/testing/model-management";

fn model_env_2() -> Application {
    app::testing::configure()
        .with_env("WHISPER_CPP_BIN", "whisper-cli")
        .with_env("WHISPER_MODELS_DIR", MODELS_DIR_2)
        .with_env("WHISPER_MODEL_BASE_URL", model_server())
        .create()
}

fn config2() -> Whisper {
    Whisper {
        bin: "whisper-cli".to_string(),
        models_dir: MODELS_DIR_2.to_string(),
        model_base_url: model_server().to_string(),
        vad_model_url: format!("{}/ggml-silero-v5.1.2.bin", model_server()),
    }
}

fn cleanup2(model: WhisperModel) {
    let config = config2();
    let _ = std::fs::remove_file(format!("{MODELS_DIR_2}/{}.downloading.json", model.as_str()));
    let _ = std::fs::remove_file(model_download::partial_path(&config, model));
    let _ = std::fs::remove_file(model_download::target_path(&config, model));
}

/// `storage::fake("app")` turned out not to isolate `settings.json` between
/// tests running concurrently in this same binary (every handler below reads
/// or writes it via `settings::load`/`save`), so every test that touches it
/// takes this lock for its duration instead.
static SETTINGS_LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

#[laravel::test(app = model_env)]
async fn downloading_a_model_queues_the_job_and_tracks_the_download(app: Application) -> laravel::Result<()> {
    let queue = queue::fake();
    std::fs::create_dir_all(MODELS_DIR)?;

    let response = app.post("/api/models/large-v3/download").await;
    response.assert_status(202);
    assert!(response.json()["jobId"].is_string());
    queue.assert_pushed_where::<ModelDownload>(|job| job.model == WhisperModel::LargeV3);

    let status = model_download::load(&config(), WhisperModel::LargeV3).await?.unwrap();
    assert_eq!(status.state, DownloadState::Downloading);

    // Re-posting while it runs re-attaches instead of queueing a second job.
    app.post("/api/models/large-v3/download")
        .await
        .assert_status(202)
        .assert_json(serde_json::json!({ "downloading": true }));

    // Cancelling drops the partial file and marks the state for the job.
    std::fs::write(partial_path(&config(), WhisperModel::LargeV3), b"partial")?;
    app.delete("/api/models/large-v3/download").await.assert_ok();
    assert!(!partial_path(&config(), WhisperModel::LargeV3).exists());
    let status = model_download::load(&config(), WhisperModel::LargeV3).await?.unwrap();
    assert_eq!(status.state, DownloadState::Cancelled);
    cleanup(WhisperModel::LargeV3);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn listing_models_reports_every_model_with_its_install_state(app: Application) -> laravel::Result<()> {
    let queue = queue::fake();
    std::fs::create_dir_all(MODELS_DIR)?;
    std::fs::write(format!("{MODELS_DIR}/ggml-medium.bin"), b"fake model")?;

    let response = app.get("/api/models").await;
    response.assert_ok();
    let body = response.json();
    let models = body["models"].as_array().unwrap();
    let names: Vec<&str> = models.iter().map(|m| m["name"].as_str().unwrap()).collect();
    assert_eq!(names, vec!["tiny", "base", "small", "medium", "large-v3"]);
    // The rows carry whatever the picker needs for its badges.
    assert_eq!(models[3]["installed"], true);
    assert_eq!(models[3]["downloading"], false);
    assert!(models[3]["progress"].is_null() || models[3]["progress"].is_object());

    // An installed model is a no-op download.
    app.post("/api/models/medium/download")
        .await
        .assert_status(202)
        .assert_json(serde_json::json!({ "installed": true }));
    queue.assert_nothing_pushed();

    // Unknown model names never reach the handler.
    app.post("/api/models/huge/download").await.assert_status(404);
    // A path-traversal-shaped `{model}` is just another unknown enum value: still 404, not a
    // filesystem escape, because `target_path` only ever joins `model.file_name()`'s fixed string.
    app.post("/api/models/..%2f..%2fetc%2fpasswd/download")
        .await
        .assert_status(404);
    app.delete("/api/models/..%2f..%2fetc%2fpasswd/download")
        .await
        .assert_status(404);
    cleanup(WhisperModel::Medium);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn the_download_job_installs_the_model_and_closes_the_state(app: Application) -> laravel::Result<()> {
    std::fs::create_dir_all(MODELS_DIR)?;

    app.job(ModelDownload {
        model: WhisperModel::Tiny,
    })
    .await
    .assert_succeeded();

    let config = config();
    assert!(model_download::target_path(&config, WhisperModel::Tiny).exists());
    assert!(!partial_path(&config, WhisperModel::Tiny).exists());
    let status = model_download::load(&config, WhisperModel::Tiny).await?.unwrap();
    assert_eq!(status.state, DownloadState::Installed);
    assert_eq!(status.bytes_total, 200_000);
    cleanup(WhisperModel::Tiny);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn a_failed_download_leaves_no_partial_file_and_reports_the_error(app: Application) -> laravel::Result<()> {
    std::fs::create_dir_all(MODELS_DIR)?;

    app.job(ModelDownload {
        model: WhisperModel::Base,
    })
    .await
    .assert_failed();

    let config = config();
    assert!(!model_download::target_path(&config, WhisperModel::Base).exists());
    assert!(!partial_path(&config, WhisperModel::Base).exists());
    let status = model_download::load(&config, WhisperModel::Base).await?.unwrap();
    assert_eq!(status.state, DownloadState::Error);
    assert!(status.error.is_some());
    cleanup(WhisperModel::Base);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn a_cancelled_state_stops_the_job_without_installing_the_model(app: Application) -> laravel::Result<()> {
    let config = config();
    std::fs::create_dir_all(MODELS_DIR)?;
    model_download::save(&config, WhisperModel::Small, &DownloadStatus::cancelled()).await?;

    app.job(ModelDownload {
        model: WhisperModel::Small,
    })
    .await
    .assert_succeeded();

    assert!(!model_download::target_path(&config, WhisperModel::Small).exists());
    assert!(!partial_path(&config, WhisperModel::Small).exists());
    let status = model_download::load(&config, WhisperModel::Small).await?.unwrap();
    assert_eq!(status.state, DownloadState::Cancelled);
    cleanup(WhisperModel::Small);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn the_vad_model_auto_downloads_into_the_models_dir(_app: Application) -> laravel::Result<()> {
    std::fs::create_dir_all(MODELS_DIR)?;
    let config = config();
    let target = model_download::vad_model_path(&config);
    let _ = std::fs::remove_file(&target);

    let path = model_download::ensure_vad_model(&config).await?;
    assert_eq!(path, target);
    assert_eq!(std::fs::read(&target)?, vec![b'v'; 10_000]);

    // already installed: serves the file without refetching
    model_download::ensure_vad_model(&config).await?;
    let _ = std::fs::remove_file(&target);
    Ok(())
}

#[laravel::test(app = model_env)]
async fn a_failed_vad_model_download_leaves_no_partial_file(_app: Application) -> laravel::Result<()> {
    // own models dir: never races the happy-path VAD download test
    let mut config = config();
    config.models_dir = "storage/testing/model-downloads-vadfail".to_string();
    config.vad_model_url = format!("{}/missing.bin", model_server());
    std::fs::create_dir_all(&config.models_dir)?;
    let target = model_download::vad_model_path(&config);
    let part = target.with_extension("bin.part");
    let _ = std::fs::remove_file(&target);

    assert!(model_download::ensure_vad_model(&config).await.is_err());
    assert!(!target.exists());
    assert!(!part.exists());
    Ok(())
}

// The tests below share `MODELS_DIR_2`/`model_env_2`, so each one below uses
// a model no other test in this group touches (large-v3+small together, but
// only sequentially within one test), keeping them race-free under parallel
// `cargo test` execution.

#[laravel::test(app = model_env_2)]
async fn listing_reports_size_and_default_and_requires_install_to_become_default(
    app: Application,
) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _guard = SETTINGS_LOCK.lock().await;
    let queue = queue::fake();
    std::fs::create_dir_all(MODELS_DIR_2)?;

    // Nothing installed yet: the built-in recommendation (large-v3) is default.
    let response = app.get("/api/models").await;
    let models = response.json()["models"].as_array().unwrap().clone();
    assert_eq!(
        models.iter().find(|m| m["name"] == "large-v3").unwrap()["default"],
        true
    );
    assert_eq!(
        models.iter().find(|m| m["name"] == "medium").unwrap()["sizeBytes"],
        serde_json::Value::Null
    );

    // Can't default to a model that isn't installed yet.
    app.put("/api/models/medium/default").await.assert_status(422);

    std::fs::write(format!("{MODELS_DIR_2}/ggml-medium.bin"), b"twelve bytes")?;
    app.put("/api/models/medium/default")
        .await
        .assert_ok()
        .assert_json(serde_json::json!({ "model": "medium", "default": true }));

    let response = app.get("/api/models").await;
    let body = response.json();
    let models = body["models"].as_array().unwrap();
    let medium = models.iter().find(|m| m["name"] == "medium").unwrap();
    assert_eq!(medium["default"], true);
    assert_eq!(medium["sizeBytes"], 12);
    assert_eq!(
        models.iter().find(|m| m["name"] == "large-v3").unwrap()["default"],
        false
    );
    assert!(body["diskUsageBytes"].as_u64().unwrap() >= 12);

    // Re-downloading an installed model (repair) drops the file up front so a
    // crash mid-job never leaves stale content, then queues a fresh fetch.
    let response = app.put("/api/models/medium/download").await;
    response.assert_status(202);
    assert!(response.json()["jobId"].is_string());
    queue.assert_pushed_where::<ModelDownload>(|job| job.model == WhisperModel::Medium);
    assert!(!model_download::target_path(&config2(), WhisperModel::Medium).exists());

    cleanup2(WhisperModel::Medium);
    Ok(())
}

#[laravel::test(app = model_env_2)]
async fn uninstalling_a_non_default_model_deletes_its_file_and_is_idempotent(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _guard = SETTINGS_LOCK.lock().await;
    std::fs::create_dir_all(MODELS_DIR_2)?;
    std::fs::write(format!("{MODELS_DIR_2}/ggml-tiny.bin"), b"model")?;

    app.delete("/api/models/tiny")
        .await
        .assert_ok()
        .assert_json(serde_json::json!({ "model": "tiny", "installed": false }));
    assert!(!model_download::target_path(&config2(), WhisperModel::Tiny).exists());

    // Already gone: a no-op, not an error.
    app.delete("/api/models/tiny")
        .await
        .assert_ok()
        .assert_json(serde_json::json!({ "model": "tiny", "installed": false }));
    Ok(())
}

/// Covers the uninstall guard end to end on one model, so it never shares a
/// file with another test running concurrently: blocked alone (last
/// installed + default), allowed once a fallback is installed (default
/// follows it), and setting default again then requires reinstalling.
#[laravel::test(app = model_env_2)]
async fn uninstalling_the_default_is_blocked_alone_and_falls_back_once_another_model_is_installed(
    app: Application,
) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _guard = SETTINGS_LOCK.lock().await;
    std::fs::create_dir_all(MODELS_DIR_2)?;
    // large-v3 is the built-in default recommendation; nothing else is installed yet.
    std::fs::write(format!("{MODELS_DIR_2}/ggml-large-v3.bin"), b"model")?;

    app.delete("/api/models/large-v3").await.assert_status(422);
    assert!(model_download::target_path(&config2(), WhisperModel::LargeV3).exists());

    std::fs::write(format!("{MODELS_DIR_2}/ggml-small.bin"), b"model")?;
    app.delete("/api/models/large-v3")
        .await
        .assert_ok()
        .assert_json(serde_json::json!({ "model": "large-v3", "installed": false }));

    let response = app.get("/api/models").await;
    let models = response.json()["models"].as_array().unwrap().clone();
    assert_eq!(
        models.iter().find(|m| m["name"] == "small").unwrap()["default"],
        true,
        "default falls back to the remaining installed model"
    );

    app.put("/api/models/large-v3/default").await.assert_status(422);

    cleanup2(WhisperModel::Small);
    Ok(())
}

#[laravel::test(app = model_env_2)]
async fn uninstalling_a_model_mid_download_is_blocked(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let _guard = SETTINGS_LOCK.lock().await;
    let config = config2();
    std::fs::create_dir_all(MODELS_DIR_2)?;
    std::fs::write(format!("{MODELS_DIR_2}/ggml-base.bin"), b"model")?;
    model_download::save(&config, WhisperModel::Base, &DownloadStatus::downloading()).await?;

    app.delete("/api/models/base").await.assert_status(422);
    assert!(model_download::target_path(&config, WhisperModel::Base).exists());

    cleanup2(WhisperModel::Base);
    Ok(())
}

#[laravel::test(app = model_env_2)]
async fn unknown_or_path_traversal_shaped_model_names_404_on_the_new_routes(app: Application) -> laravel::Result<()> {
    // Same guarantee as the download routes: `{model}` only ever parses into a fixed
    // `WhisperModel` variant, so there is no path to escape `models_dir` with.
    app.delete("/api/models/huge").await.assert_status(404);
    app.delete("/api/models/..%2f..%2fetc%2fpasswd")
        .await
        .assert_status(404);
    app.put("/api/models/huge/default").await.assert_status(404);
    app.put("/api/models/..%2f..%2fetc%2fpasswd/default")
        .await
        .assert_status(404);
    app.put("/api/models/huge/download").await.assert_status(404);
    Ok(())
}
