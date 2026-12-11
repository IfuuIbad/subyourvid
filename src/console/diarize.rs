use std::path::PathBuf;

use laravel::console::{Console, command};

use crate::services::diarize;

/// Diarize a media file locally (CAM++ ONNX embeddings) and print speaker
/// segments as JSON. Spike tooling; model download is still manual.
#[command("diarize:run")]
pub async fn diarize_run(
    /// Audio or video file to diarize.
    audio: PathBuf,
    /// Cosine threshold for agglomerative speaker clustering (default 0.3, tuned
    /// on the probe fixture; see docs/diarization-spike.md).
    #[arg(long)]
    threshold: Option<f64>,
    /// ONNX speaker-embedding model (CAM++ 192-dim).
    #[arg(long, default_value = "storage/app/models/campplus_cn_en_common_200k.onnx")]
    model: PathBuf,
    console: &mut Console,
) -> laravel::Result<()> {
    let segments = diarize::run(&audio, &model, threshold).await?;
    console.line(serde_json::to_string_pretty(&segments)?);
    Ok(())
}
