use std::sync::atomic::AtomicBool;

use laravel::config::Section;
use laravel::console::{Console, command};
use tokio::sync::mpsc::{UnboundedReceiver, unbounded_channel};

use crate::config::services::Whisper;
use crate::services::model_download;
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
    if model_download::target_path(&config, model).exists() {
        console.info(format!("`{}` is already downloaded.", model.file_name()));
        return Ok(());
    }

    let (updates, progress) = unbounded_channel();
    let cancelled = AtomicBool::new(false);
    let (downloaded, drawn) = tokio::join!(
        model_download::download(&config, model, &cancelled, updates),
        draw(progress, console, model),
    );
    drawn?;
    let bytes = downloaded?;
    console.info(format!("Model downloaded ({bytes} bytes)."));
    Ok(())
}

/// Renders the download bar from the streamed byte counts.
async fn draw(
    mut updates: UnboundedReceiver<(u64, u64)>,
    console: &mut Console,
    model: WhisperModel,
) -> std::io::Result<()> {
    let Some((mut delivered, total)) = updates.recv().await else {
        return Ok(());
    };
    let mut bar = console.progress(total, format!("Downloading {}...", model.file_name()))?;
    bar.advance(delivered);
    while let Some((bytes, _)) = updates.recv().await {
        bar.advance(bytes - delivered);
        delivered = bytes;
    }
    bar.finish("Model downloaded.")
}
