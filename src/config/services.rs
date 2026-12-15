use laravel::config::Section;

/// Root of the "app" disk (see config::filesystems): source videos, thumbnails,
/// and per-project status/subtitle JSON. Handlers that build these paths by hand
/// (bypassing the disk abstraction, for the Windows-lock-retry helpers) read the
/// same root here so dev and test storage never collide.
#[derive(Debug, Clone, Section)]
pub struct Storage {
    #[env("APP_STORAGE_PATH", default = "storage/app")]
    pub app_root: String,
}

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

/// Prebuilt Windows binaries the packaged desktop build fetches on first run
/// (`app:bootstrap`), since neither ships inside the installer.
#[derive(Debug, Clone, Section)]
pub struct RuntimeDeps {
    /// FFmpeg-Builds' rolling "latest" Windows x64 GPL static build.
    #[env(
        "FFMPEG_DOWNLOAD_URL",
        default = "https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip"
    )]
    pub ffmpeg_url: String,
    /// whisper.cpp's `b5907` CI build (plain Windows x64 CPU binaries); GitHub
    /// Releases stopped attaching Windows assets to tagged releases, so this
    /// pins a known-good nightly build tag instead.
    #[env(
        "WHISPER_CLI_DOWNLOAD_URL",
        default = "https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip"
    )]
    pub whisper_cli_url: String,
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
