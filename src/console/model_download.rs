use std::path::Path;

use laravel::config::Section;
use laravel::console::{Console, command};
use laravel::http::client;
use laravel::stream::TryStreamExt;
use tokio::io::AsyncWriteExt;

use crate::config::services::Whisper;
use crate::services::whisper::WhisperModel;

/// Download a whisper.cpp ggml model into the models directory.
#[command("model:download")]
pub async fn download_model(
    /// The model to download (tiny, base, small, medium, or large-v3).
    #[arg(value_enum)]
    model: WhisperModel,
    config: Section<Whisper>,
    console: &mut Console,
) -> laravel::Result<()> {
    let dir = Path::new(&config.models_dir);
    let target = dir.join(model.file_name());
    if target.exists() {
        console.info(format!("`{}` is already downloaded.", model.file_name()));
        return Ok(());
    }
    std::fs::create_dir_all(dir)?;

    // The namespace the upstream `models/download-ggml-model.sh` (v1.9.6) uses;
    // `ggml-org/whisper.cpp` returns 401 to anonymous clients.
    let url = format!(
        "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/{}",
        model.file_name()
    );
    let response = client::get(url).ensure_successful().stream().await?;
    let total = response
        .header("content-length")
        .and_then(|length| length.parse::<u64>().ok())
        .unwrap_or(1);
    let mut progress = console.progress(total, format!("Downloading {}...", model.file_name()))?;

    // Write to a `.part` file so an interrupted download never leaves a broken model.
    let part = Path::new(&format!("{}.part", target.display())).to_path_buf();
    let mut file = tokio::fs::File::create(&part).await?;
    let mut chunks = response.chunks();
    while let Some(chunk) = chunks.try_next().await? {
        file.write_all(&chunk).await?;
        progress.advance(chunk.len() as u64);
    }
    file.flush().await?;
    drop(file);
    tokio::fs::rename(&part, &target).await?;

    progress.finish("Model downloaded.")?;
    Ok(())
}
