use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

/// whisper.cpp transcription engine and its downloaded ggml models.
#[derive(Debug, Clone, Section)]
pub struct Whisper {
    /// Path to the whisper.cpp CLI binary.
    #[env("WHISPER_CPP_BIN", default = "whisper-cli")]
    pub bin: String,
    /// Directory holding `ggml-<model>.bin` files.
    #[env("WHISPER_MODELS_DIR", default = "storage/app/models")]
    pub models_dir: String,
    /// Base URL the upstream `models/download-ggml-model.sh` (v1.9.6) pulls
    /// models from; `ggml-org/whisper.cpp` returns 401 to anonymous clients.
    #[env(
        "WHISPER_MODEL_BASE_URL",
        default = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main"
    )]
    pub model_base_url: String,
    /// Upstream URL of the silero VAD ggml model whisper-cli's `--vad` needs
    /// (~2 MB), matching whisper.cpp's `models/download-vad-model.sh` (v5.1.2).
    #[env(
        "WHISPER_VAD_MODEL_URL",
        default = "https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin"
    )]
    pub vad_model_url: String,
}

/// Local speaker-diarization engine (CAM++ ONNX embeddings; see
/// docs/diarization-spike.md). The embedding model lives beside the whisper
/// ggml models in `WHISPER_MODELS_DIR` and is fetched on first auto-detect run.
#[derive(Debug, Clone, Section)]
pub struct Diarization {
    /// Upstream URL of the 28 MB CAM++ speaker-embedding model.
    #[env(
        "DIARIZATION_MODEL_URL",
        default = "https://huggingface.co/welcomyou/campplus-3dspeaker-200k-onnx/resolve/main/campplus_cn_en_common_200k.onnx"
    )]
    pub model_url: String,
}
