use std::io::{Read, Write};
use std::net::TcpListener;
use std::sync::OnceLock;

use app::config::services::Whisper;
use app::jobs::ModelDownload;
use app::services::model_download::{self, DownloadState, DownloadStatus, partial_path};
use app::services::whisper::WhisperModel;
use laravel::queue;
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
    let models = response.json();
    let names: Vec<&str> = models
        .as_array()
        .unwrap()
        .iter()
        .map(|m| m["name"].as_str().unwrap())
        .collect();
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
