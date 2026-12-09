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
}
