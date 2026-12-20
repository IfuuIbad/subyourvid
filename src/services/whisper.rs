//! whisper.cpp transcription: run the CLI on a video's audio and turn its JSON
//! output into frame-aligned subtitle cues.
//!
//! Manual smoke run (not CI): `cargo run -- model:download small`, upload a ~10s
//! clip via `POST /api/projects`, then `POST /api/projects/{id}/transcribe`
//! `{"model":"small"}` and poll `GET /api/projects/{id}/transcribe` until `done`.

use std::ffi::OsString;
use std::path::Path;
use std::str::FromStr;

use laravel::console::clap;
use laravel::prelude::*;
use laravel::process::{OutputKind, Process, RunningProcess};
use laravel::stream::StreamExt;
use serde::{Deserialize, Serialize};
use tokio::sync::mpsc::UnboundedSender;

use crate::config::services::Whisper;
use crate::services::model_download;
use crate::support::subtitle::document::SubtitleDocument;
use crate::support::subtitle::frame::Fps;

/// Longest subtitle line and cue before it splits at a word boundary — the
/// standard subtitle limits.
const MAX_LINE_CHARS: usize = 42;
const MAX_LINE_SECONDS: f64 = 5.0;

/// ggml model flavors published at https://huggingface.co/ggerganov/whisper.cpp.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum WhisperModel {
    Tiny,
    Base,
    Small,
    Medium,
    LargeV3,
}

impl WhisperModel {
    /// Every published model, in ascending size order.
    pub const ALL: [WhisperModel; 5] = [
        WhisperModel::Tiny,
        WhisperModel::Base,
        WhisperModel::Small,
        WhisperModel::Medium,
        WhisperModel::LargeV3,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            WhisperModel::Tiny => "tiny",
            WhisperModel::Base => "base",
            WhisperModel::Small => "small",
            WhisperModel::Medium => "medium",
            WhisperModel::LargeV3 => "large-v3",
        }
    }

    /// whisper.cpp names its model files `ggml-<model>.bin`.
    pub fn file_name(self) -> String {
        format!("ggml-{}.bin", self.as_str())
    }
}

impl FromStr for WhisperModel {
    type Err = String;

    fn from_str(name: &str) -> Result<Self, Self::Err> {
        match name {
            "tiny" => Ok(Self::Tiny),
            "base" => Ok(Self::Base),
            "small" => Ok(Self::Small),
            "medium" => Ok(Self::Medium),
            "large-v3" => Ok(Self::LargeV3),
            _ => Err(format!(
                "unknown whisper model `{name}`; expected tiny, base, small, medium, or large-v3"
            )),
        }
    }
}

/// Language pinned for the run; `Auto` keeps whisper.cpp's own detection.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "lowercase")]
pub enum WhisperLanguage {
    #[default]
    Auto,
    Id,
    En,
}

impl WhisperLanguage {
    pub fn as_str(self) -> &'static str {
        match self {
            WhisperLanguage::Auto => "auto",
            WhisperLanguage::Id => "id",
            WhisperLanguage::En => "en",
        }
    }
}

impl FromStr for WhisperLanguage {
    type Err = String;

    fn from_str(name: &str) -> Result<Self, Self::Err> {
        match name {
            "auto" => Ok(Self::Auto),
            "id" => Ok(Self::Id),
            "en" => Ok(Self::En),
            _ => Err(format!("unknown language `{name}`; expected auto, id, or en")),
        }
    }
}

/// Which backend whisper-cli should run on. `Gpu` is the default and runs
/// whisper-cli's own backend pick (Vulkan when a GPU is detected, CPU
/// otherwise); `Cpu` forces `-ng` (no-gpu) to force CPU even when a GPU is
/// present.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "lowercase")]
pub enum WhisperDevice {
    #[default]
    Gpu,
    Cpu,
}

impl WhisperDevice {
    pub fn as_str(self) -> &'static str {
        match self {
            WhisperDevice::Gpu => "gpu",
            WhisperDevice::Cpu => "cpu",
        }
    }
}

impl FromStr for WhisperDevice {
    type Err = String;

    fn from_str(name: &str) -> Result<Self, Self::Err> {
        match name {
            "gpu" => Ok(Self::Gpu),
            "cpu" => Ok(Self::Cpu),
            _ => Err(format!("unknown device `{name}`; expected gpu or cpu")),
        }
    }
}

/// The backend whisper-cli actually picked on this machine, for the
/// transcribe dialog's transparency line ("GPU: AMD Radeon RX 6600 XT" /
/// "CPU: ..."). whisper.cpp only enumerates Vulkan devices while loading a
/// model (see `whisper_backend_init_gpu` in whisper.cpp's `src/whisper.cpp`),
/// not on `--help`, so detection needs a real model file to probe with.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    pub name: String,
    pub backend: &'static str,
}

static DEVICE_CACHE: std::sync::Mutex<Option<DeviceInfo>> = std::sync::Mutex::new(None);

/// Detects the local backend once a model is available to probe with, and
/// caches the result for the process lifetime: the model picker polls
/// `/api/models` every second during a download, so repeat calls must not
/// respawn whisper-cli. Returns `None` until at least one model is installed.
pub async fn device_info(config: &Whisper, probe_model: Option<&Path>) -> Option<DeviceInfo> {
    if let Some(cached) = DEVICE_CACHE.lock().unwrap().clone() {
        return Some(cached);
    }
    // whisper-cli's GPU build statically imports `vulkan-1.dll`; launching it
    // without that DLL present is a hard process-start failure, not something
    // whisper-cli's own CPU fallback can catch. Skip spawning it entirely.
    let info = if vulkan_loader_available() {
        probe_device(config, probe_model?).await?
    } else {
        parse_device_info("")?
    };
    *DEVICE_CACHE.lock().unwrap() = Some(info.clone());
    Some(info)
}

/// Whether `vulkan-1.dll` — the Vulkan loader ggml's GPU backend statically
/// imports — is present on this machine, either system-wide (ships with the
/// GPU driver: AMD/NVIDIA/Intel) or bundled by `make:portable` next to
/// `whisper-cli.exe` (see `scripts/make-portable.mjs`'s `bundleVulkanLoader`).
/// The bundled copy must be checked too: Windows' DLL search order already
/// resolves it from there, so skipping this check would force CPU even on a
/// machine where the bundled loader would actually work. Only lives on
/// Windows, so other platforms report present (nothing to guard there).
#[cfg(windows)]
fn vulkan_loader_available() -> bool {
    let system_root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".to_string());
    vulkan_loader_present_at(&system_root, &crate::services::runtime_deps::whisper_cli_path())
}

#[cfg(not(windows))]
fn vulkan_loader_available() -> bool {
    true
}

/// Best-effort "a GPU is probably usable" hint for the export dialog's encoder
/// badge: it's the same Vulkan loader check whisper transcription falls back
/// on, so it can say a GPU is present without AMD/Intel/NVIDIA-specific
/// detection, but it doesn't prove ffmpeg's NVENC specifically will init —
/// `services::export_video` still falls back to `libx264` if that fails.
pub fn gpu_hint() -> bool {
    vulkan_loader_available()
}

// Only the Windows caller uses this; on other targets it would be dead code,
// but the unit tests below exercise it everywhere, so silence the lib-target lint.
#[cfg_attr(not(windows), allow(dead_code))]
fn vulkan_loader_present_at(system_root: &str, whisper_cli_path: &Path) -> bool {
    Path::new(system_root).join("System32").join("vulkan-1.dll").exists()
        || whisper_cli_path.with_file_name("vulkan-1.dll").exists()
}

/// Forces CPU when the GPU path was requested but the Vulkan loader is
/// missing, so whisper-cli is never launched in a configuration that would
/// hard-crash on start instead of degrading gracefully.
fn resolve_device(requested: WhisperDevice, vulkan_present: bool) -> WhisperDevice {
    if requested == WhisperDevice::Gpu && !vulkan_present {
        WhisperDevice::Cpu
    } else {
        requested
    }
}

/// The device a transcription run will actually use: GPU as requested, or CPU
/// when the Vulkan loader isn't on this machine. Callers compare this against
/// the requested device to know whether to surface a fallback notice.
pub fn effective_device(requested: WhisperDevice) -> WhisperDevice {
    resolve_device(requested, vulkan_loader_available())
}

async fn probe_device(config: &Whisper, model_file: &Path) -> Option<DeviceInfo> {
    let probe_wav = std::env::temp_dir().join("subyourvid-device-probe.wav");
    if !probe_wav.exists() {
        write_silent_wav(&probe_wav).ok()?;
    }
    let out_base = std::env::temp_dir().join("subyourvid-device-probe");
    let args: Vec<OsString> = [
        config.bin.as_str(),
        "-m",
        model_file.to_str().unwrap_or_default(),
        "-f",
        probe_wav.to_str().unwrap_or_default(),
        "-of",
        out_base.to_str().unwrap_or_default(),
    ]
    .iter()
    .map(OsString::from)
    .collect();
    let result = Process::new(args).forever().run().await.ok()?;
    let _ = std::fs::remove_file(out_base.with_extension("json"));
    parse_device_info(&result.error_output())
}

/// `ggml_vulkan: 0 = <name> (<driver>) | ...` on a Vulkan build, nothing of
/// the sort on a CPU-only one.
fn parse_device_info(log: &str) -> Option<DeviceInfo> {
    for line in log.lines() {
        if let Some(rest) = line.trim().strip_prefix("ggml_vulkan: 0 = ") {
            let name = rest.split(" (").next().unwrap_or(rest).trim();
            if !name.is_empty() {
                return Some(DeviceInfo {
                    name: name.to_string(),
                    backend: "vulkan",
                });
            }
        }
    }
    Some(DeviceInfo {
        name: std::env::var("PROCESSOR_IDENTIFIER").unwrap_or_else(|_| "CPU".to_string()),
        backend: "cpu",
    })
}

/// 0.5s of 16 kHz mono silence — just enough for whisper-cli to load a model
/// and enumerate backends; never actually transcribed.
fn write_silent_wav(path: &Path) -> std::io::Result<()> {
    const SAMPLE_RATE: u32 = 16_000;
    let data_len: u32 = SAMPLE_RATE; // 0.5s * 2 bytes/sample
    let mut bytes = Vec::with_capacity(44 + data_len as usize);
    bytes.extend_from_slice(b"RIFF");
    bytes.extend_from_slice(&(36 + data_len).to_le_bytes());
    bytes.extend_from_slice(b"WAVE");
    bytes.extend_from_slice(b"fmt ");
    bytes.extend_from_slice(&16u32.to_le_bytes());
    bytes.extend_from_slice(&1u16.to_le_bytes()); // PCM
    bytes.extend_from_slice(&1u16.to_le_bytes()); // mono
    bytes.extend_from_slice(&SAMPLE_RATE.to_le_bytes());
    bytes.extend_from_slice(&(SAMPLE_RATE * 2).to_le_bytes()); // byte rate
    bytes.extend_from_slice(&2u16.to_le_bytes()); // block align
    bytes.extend_from_slice(&16u16.to_le_bytes()); // bits per sample
    bytes.extend_from_slice(b"data");
    bytes.extend_from_slice(&data_len.to_le_bytes());
    bytes.resize(bytes.len() + data_len as usize, 0);
    std::fs::write(path, bytes)
}

#[derive(Debug, thiserror::Error)]
pub enum WhisperError {
    #[error("whisper.cpp failed: {0}")]
    Process(String),
    #[error("whisper model `{0}` is not downloaded; run `model:download {0}`")]
    MissingModel(&'static str),
    #[error("the silero VAD model is not downloaded; rerun the transcription to fetch it")]
    MissingVadModel,
    #[error("the project's frame rate is invalid")]
    InvalidFrameRate,
    #[error(transparent)]
    Io(#[from] std::io::Error),
    #[error(transparent)]
    Json(#[from] serde_json::Error),
}

/// One transcribed line with timings resolved against the project's fps.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Segment {
    pub start_frame: i64,
    pub end_frame: i64,
    pub text: String,
}

/// Noise-control knobs for one transcription run: VAD gates silence/music out
/// of the decode (anti-hallucination) and denoise cleans the extracted wav.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct NoiseSettings {
    pub vad_enabled: bool,
    pub vad_threshold: f64,
    pub no_speech_threshold: f64,
    pub denoise: bool,
}

impl Default for NoiseSettings {
    fn default() -> Self {
        NoiseSettings {
            vad_enabled: true,
            vad_threshold: 0.5,
            no_speech_threshold: 0.6,
            denoise: false,
        }
    }
}

/// whisper.cpp only reads 16 kHz mono wav, so pull that track out of the source
/// first. `denoise` pre-filters it with ffmpeg's FFT denoiser.
pub async fn extract_wav(video: &Path, wav: &Path, denoise: bool) -> Result<(), WhisperError> {
    std::fs::create_dir_all(wav.parent().unwrap())?;
    let result = Process::new(extract_args(video, wav, denoise))
        .forever()
        .run()
        .await
        .map_err(|error| WhisperError::Process(error.to_string()))?;
    if !result.successful() {
        return Err(WhisperError::Process(format!(
            "ffmpeg could not extract audio: {}",
            result.error_output().trim()
        )));
    }
    Ok(())
}

fn extract_args(video: &Path, wav: &Path, denoise: bool) -> Vec<OsString> {
    let mut args: Vec<OsString> = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        video.to_str().unwrap_or_default(),
        "-vn",
    ]
    .iter()
    .map(OsString::from)
    .collect();
    if denoise {
        args.push("-af".into());
        args.push("afftdn=nr=12:tn=1".into());
    }
    args.extend(
        [
            "-ar",
            "16000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            wav.to_str().unwrap_or_default(),
        ]
        .iter()
        .map(OsString::from),
    );
    args
}

/// Runs whisper.cpp on the wav and returns one segment per spoken line,
/// forwarding every `progress = N%` percent its stderr emits to `progress` as
/// the lines arrive. Streamed via the process API rather than `.output()` so
/// the job can persist live percent; the sender is dropped when the run ends.
/// VAD reads the silero model from the models dir; the job downloads it first.
#[allow(clippy::too_many_arguments)]
pub async fn transcribe(
    config: &Whisper,
    model: WhisperModel,
    language: WhisperLanguage,
    device: WhisperDevice,
    audio: &Path,
    fps: &Fps,
    settings: &NoiseSettings,
    keywords: Option<&str>,
    progress: UnboundedSender<f32>,
) -> Result<Vec<Segment>, WhisperError> {
    let device = effective_device(device);
    let model_file = Path::new(&config.models_dir).join(model.file_name());
    if !model_file.exists() {
        return Err(WhisperError::MissingModel(model.as_str()));
    }
    if settings.vad_enabled && !Path::new(&vad_model_arg(config)).exists() {
        return Err(WhisperError::MissingVadModel);
    }
    // whisper.cpp only writes JSON to `<base>.json`, never stdout.
    let out_base = audio.with_extension("");
    let mut run = Process::new(args(
        config,
        &model_file,
        language,
        device,
        audio,
        &out_base,
        settings,
        keywords,
    ))
    .forever()
    .start()
    .map_err(|error| WhisperError::Process(error.to_string()))?;
    stream_progress(&mut run, &progress).await;
    let result = run
        .wait()
        .await
        .map_err(|error| WhisperError::Process(error.to_string()))?;
    if !result.successful() {
        return Err(WhisperError::Process(result.error_output().trim().to_string()));
    }
    let mut cues = parse_cues(&std::fs::read(out_base.with_extension("json"))?, fps)?;
    if language == WhisperLanguage::Id {
        for cue in &mut cues {
            cue.text = normalize_indonesian_slang(&cue.text);
        }
    }
    Ok(cues)
}

/// The silero VAD model sits next to the ggml models; forward slashes keep the
/// CLI argument identical on every platform.
fn vad_model_arg(config: &Whisper) -> String {
    format!(
        "{}/{}",
        config.models_dir.trim_end_matches('/'),
        model_download::VAD_MODEL_FILE
    )
}

/// Primes whisper.cpp for casual Jakarta-slang Indonesian and common
/// profanity spellings (`anjing`, `cok`, `najis`, `bangsat`, `kampret`),
/// which the model otherwise tends to censor into euphemisms or mishear.
/// Measured on `scripts/eval-whisper-id` (large-v3+VAD): WER 69.7% -> 63.6%,
/// CER 47.1% -> 38.4%; see `scripts/eval-whisper-id/results.jsonl`.
const INDONESIAN_PROMPT: &str = "Obrolan santai bahasa Indonesia gaul (gue, lo, anjing, cok, najis, bangsat, kampret), dengan campur kata bahasa Inggris.";

/// Appends the project's keywords (proper nouns/brands/names the user
/// listed) to the base prompt — whisper.cpp has no `--hotwords` flag in
/// this build, so `--prompt` is the only lever for biasing rare words.
fn build_prompt(keywords: Option<&str>) -> String {
    match keywords.map(str::trim).filter(|keywords| !keywords.is_empty()) {
        Some(keywords) => format!("{INDONESIAN_PROMPT} Kata kunci: {keywords}."),
        None => INDONESIAN_PROMPT.to_string(),
    }
}

/// Fixes whisper.cpp's most common Indonesian profanity near-misses: "cok"
/// misheard as "co", and "najis" misheard as "nasis" or "majis". Word-boundary
/// and case-insensitive; deliberately excludes "Adik" -> "anjing" (also seen
/// in near-miss output) because "adik" is a common real word meaning
/// "younger sibling" and would corrupt unrelated transcriptions. Measured on
/// `scripts/eval-whisper-id` across all fixtures: a consistent few-point
/// WER/CER win with no regressions; see docs/eval/whisper-id-accuracy.md.
fn normalize_indonesian_slang(text: &str) -> String {
    text.split_whitespace()
        .map(|token| {
            let prefix_len = token.find(|c: char| c.is_alphanumeric()).unwrap_or(token.len());
            let (prefix, rest) = token.split_at(prefix_len);
            let core_len = rest.rfind(|c: char| c.is_alphanumeric()).map_or(0, |i| i + 1);
            let (core, suffix) = rest.split_at(core_len);
            match core.to_lowercase().as_str() {
                "co" => format!("{prefix}cok{suffix}"),
                "nasis" | "majis" => format!("{prefix}najis{suffix}"),
                _ => token.to_string(),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

/// `Auto` omits `--language` entirely so whisper.cpp runs its own detection.
/// The noise settings map 1:1 onto whisper-cli's VAD/no-speech flags.
#[allow(clippy::too_many_arguments)]
fn args(
    config: &Whisper,
    model_file: &Path,
    language: WhisperLanguage,
    device: WhisperDevice,
    audio: &Path,
    out_base: &Path,
    settings: &NoiseSettings,
    keywords: Option<&str>,
) -> Vec<OsString> {
    let mut args: Vec<OsString> = [
        config.bin.as_str(),
        "-m",
        model_file.to_str().unwrap_or_default(),
        "-f",
        audio.to_str().unwrap_or_default(),
        // -pp prints `progress = N%` on stderr (off by default); -oj: full
        // JSON; -ojf keeps raw token timings for future karaoke; -sow makes
        // those tokens whole words instead of sub-word BPE pieces (verified
        // via `whisper-cli --help`: "split on word rather than on token").
        "-pp",
        "-oj",
        "-ojf",
        "-sow",
        "-of",
        out_base.to_str().unwrap_or_default(),
    ]
    .iter()
    .map(OsString::from)
    .collect();
    if language != WhisperLanguage::Auto {
        args.push("--language".into());
        args.push(language.as_str().into());
    }
    if language == WhisperLanguage::Id {
        args.push("--prompt".into());
        args.push(build_prompt(keywords).into());
    }
    if device == WhisperDevice::Cpu {
        args.push("-ng".into());
    }
    args.push("-nth".into());
    args.push(settings.no_speech_threshold.to_string().into());
    if settings.vad_enabled {
        args.push("--vad".into());
        args.push("--vad-model".into());
        args.push(vad_model_arg(config).into());
        args.push("-vt".into());
        args.push(settings.vad_threshold.to_string().into());
        args.push("-vsd".into());
        args.push("100".into());
    }
    args
}

/// Drains stderr into `progress`, buffering across chunks since one chunk may
/// span partial or multiple lines. whisper.cpp emits `progress = X.Y%` lines
/// (with `\r` padding) while decoding and nothing recognizable on old builds.
async fn stream_progress(run: &mut RunningProcess, progress: &UnboundedSender<f32>) {
    let mut chunks = run.chunks();
    let mut pending = String::new();
    while let Some(output) = chunks.next().await {
        if output.kind() != OutputKind::Stderr {
            continue;
        }
        pending.push_str(&output.text());
        while let Some(end) = pending.find('\n') {
            let line: String = pending.drain(..=end).collect();
            if let Some(percent) = parse_progress_line(&line) {
                let _ = progress.send(percent);
            }
        }
    }
    if let Some(percent) = parse_progress_line(&pending) {
        let _ = progress.send(percent);
    }
}

/// Parses one stderr line into a 0-100 percent when it carries whisper
/// progress; tolerant of spacing, decimals, and `\r` line padding.
pub fn parse_progress_line(line: &str) -> Option<f32> {
    let keyword = "progress";
    let (at, _) = line.rmatch_indices(keyword).find(|(at, _)| {
        line[..*at]
            .chars()
            .next_back()
            .is_none_or(|before| !before.is_alphanumeric() && before != '_')
    })?;
    let value = line[at + keyword.len()..].trim_start();
    let value = value.strip_prefix('=')?.trim_start();
    let digits: String = value.chars().take_while(|c| c.is_ascii_digit() || *c == '.').collect();
    let percent: f32 = digits.parse().ok()?;
    (0.0..=100.0).contains(&percent).then_some(percent)
}

#[derive(Debug, Deserialize)]
struct WhisperOutput {
    transcription: Vec<WhisperLine>,
}

#[derive(Debug, Deserialize)]
struct WhisperLine {
    offsets: WhisperOffsets,
    text: String,
}

#[derive(Debug, Deserialize)]
struct WhisperOffsets {
    from: f64,
    to: f64,
}

/// Parses whisper.cpp `-oj` output (offsets in milliseconds) into frame-aligned cues.
pub fn parse_cues(json: &[u8], fps: &Fps) -> Result<Vec<Segment>, WhisperError> {
    let output: WhisperOutput = serde_json::from_slice(json)?;
    let mut cues = Vec::new();
    for line in output.transcription {
        let text = line.text.trim();
        if text.is_empty() {
            continue;
        }
        let start_frame = fps.to_frame(line.offsets.from / 1000.0);
        let end_frame = fps.to_frame(line.offsets.to / 1000.0).max(start_frame + 1);
        cues.push(Segment {
            start_frame,
            end_frame,
            text: text.to_string(),
        });
    }
    Ok(cues)
}

/// Builds the subtitle document, splitting every cue longer than
/// `MAX_LINE_CHARS` characters or `MAX_LINE_SECONDS` seconds at word boundaries.
pub fn build_document(fps: Fps, segments: Vec<Segment>) -> SubtitleDocument {
    let mut document = SubtitleDocument::new(fps);
    for segment in segments {
        for piece in split_segment(&segment, &fps) {
            document
                .add_cue(piece.start_frame, piece.end_frame, piece.text)
                .expect("split pieces carry valid timing");
        }
    }
    document
}

fn split_segment(segment: &Segment, fps: &Fps) -> Vec<Segment> {
    let words: Vec<&str> = segment.text.split_whitespace().collect();
    let chars = segment.text.chars().count();
    let duration = segment.end_frame - segment.start_frame;
    let by_chars = chars.div_ceil(MAX_LINE_CHARS);
    let max_frames = fps.to_frame(MAX_LINE_SECONDS).max(1);
    let by_time = ((duration + max_frames - 1) / max_frames).max(1) as usize;
    let parts = by_chars.max(by_time).min(words.len()).max(1);
    if parts == 1 {
        return vec![segment.clone()];
    }
    let per_part = words.len() / parts;
    let extra = words.len() % parts;
    let total_chars = chars.max(1);
    let mut pieces = Vec::with_capacity(parts);
    let mut consumed = 0usize;
    let mut chars_used = 0usize;
    let mut start_frame = segment.start_frame;
    for index in 0..parts {
        let take = per_part + usize::from(index < extra);
        let text = words[consumed..consumed + take].join(" ");
        consumed += take;
        chars_used += text.chars().count();
        let end_frame = if index + 1 == parts {
            segment.end_frame
        } else {
            segment.start_frame + (duration as f64 * chars_used as f64 / total_chars as f64).round() as i64
        };
        pieces.push(Segment {
            start_frame,
            end_frame,
            text,
        });
        start_frame = end_frame;
    }
    pieces
}

#[cfg(test)]
mod tests {
    use super::*;

    // Trimmed copy of whisper.cpp v1.9 `-oj` output on a short clip.
    const FIXTURE: &str = r#"{
        "systeminfo": "test",
        "result": { "language": "en" },
        "transcription": [
            {
                "timestamps": { "from": "00:00:00,000", "to": "00:00:02,000" },
                "offsets": { "from": 0, "to": 2000 },
                "text": " Hello there everyone",
                "tokens": []
            },
            {
                "timestamps": { "from": "00:00:02,000", "to": "00:00:02,200" },
                "offsets": { "from": 2000, "to": 2200 },
                "text": "   ",
                "tokens": []
            },
            {
                "timestamps": { "from": "00:00:02,500", "to": "00:00:04,100" },
                "offsets": { "from": 2500, "to": 4100 },
                "text": " Second line",
                "tokens": []
            }
        ]
    }"#;

    #[test]
    fn parses_whisper_output_into_frame_aligned_cues() {
        let fps = Fps::integer(30).unwrap();
        let cues = parse_cues(FIXTURE.as_bytes(), &fps).unwrap();

        assert_eq!(
            cues,
            vec![
                Segment {
                    start_frame: 0,
                    end_frame: 60,
                    text: "Hello there everyone".to_string(),
                },
                Segment {
                    start_frame: 75,
                    end_frame: 123,
                    text: "Second line".to_string(),
                },
            ]
        );
    }

    #[test]
    fn splits_cues_longer_than_forty_two_characters() {
        let fps = Fps::integer(30).unwrap();
        let text =
            "aaaaaaaaa bbbbbbbbb ccccccccc ddddddddd eeeeeeeee fffffffff ggggggggg hhhhhhhhh iiiiiiiii jjjjjjjjj";
        let segment = Segment {
            start_frame: 0,
            end_frame: 30,
            text: text.to_string(),
        };

        let pieces = split_segment(&segment, &fps);

        assert_eq!(pieces.len(), 3);
        for piece in &pieces {
            assert!(piece.text.chars().count() <= 42);
            assert!(piece.end_frame > piece.start_frame);
        }
        assert_eq!(pieces.first().unwrap().start_frame, 0);
        assert_eq!(pieces.last().unwrap().end_frame, 30);
        assert_eq!(
            pieces
                .iter()
                .map(|piece| piece.text.clone())
                .collect::<Vec<_>>()
                .join(" "),
            text
        );
    }

    #[test]
    fn splits_cues_longer_than_five_seconds() {
        let fps = Fps::integer(30).unwrap();
        let segment = Segment {
            start_frame: 0,
            end_frame: 330,
            text: "aa bb cc dd ee ff gg hh ii jj kk ll".to_string(),
        };

        let pieces = split_segment(&segment, &fps);

        assert_eq!(pieces.len(), 3);
        let max_frames = fps.to_frame(MAX_LINE_SECONDS);
        for pair in pieces.windows(2) {
            assert_eq!(pair[0].end_frame, pair[1].start_frame);
        }
        for piece in &pieces {
            assert!(piece.end_frame - piece.start_frame <= max_frames);
        }
        assert_eq!(pieces.last().unwrap().end_frame, 330);
    }

    #[test]
    fn keeps_short_cues_whole() {
        let fps = Fps::integer(30).unwrap();
        let segment = Segment {
            start_frame: 10,
            end_frame: 40,
            text: "short and sweet".to_string(),
        };

        assert_eq!(split_segment(&segment, &fps), vec![segment]);
    }

    fn args_for(language: WhisperLanguage) -> Vec<String> {
        noise_args_for(language, &NoiseSettings::default())
    }

    fn noise_args_for(language: WhisperLanguage, settings: &NoiseSettings) -> Vec<String> {
        device_args_for(language, WhisperDevice::Gpu, settings)
    }

    fn device_args_for(language: WhisperLanguage, device: WhisperDevice, settings: &NoiseSettings) -> Vec<String> {
        keyword_args_for(language, device, settings, None)
    }

    fn keyword_args_for(
        language: WhisperLanguage,
        device: WhisperDevice,
        settings: &NoiseSettings,
        keywords: Option<&str>,
    ) -> Vec<String> {
        let config = Whisper {
            bin: "whisper-cli".to_string(),
            models_dir: "models".to_string(),
            model_base_url: "https://example.invalid".to_string(),
            vad_model_url: "https://example.invalid/vad.bin".to_string(),
        };
        args(
            &config,
            Path::new("models/ggml-small.bin"),
            language,
            device,
            Path::new("audio.wav"),
            Path::new("audio"),
            settings,
            keywords,
        )
        .iter()
        .map(|arg| arg.to_string_lossy().into_owned())
        .collect()
    }

    #[test]
    fn cpu_device_passes_no_gpu_flag() {
        let args = device_args_for(WhisperLanguage::Auto, WhisperDevice::Cpu, &NoiseSettings::default());
        assert!(args.iter().any(|arg| arg == "-ng"));
    }

    #[test]
    fn gpu_device_omits_the_no_gpu_flag() {
        let args = device_args_for(WhisperLanguage::Auto, WhisperDevice::Gpu, &NoiseSettings::default());
        assert!(!args.iter().any(|arg| arg == "-ng"));
    }

    #[test]
    fn parses_the_gpu_device_name_from_vulkan_init_log() {
        let log = "ggml_vulkan: Found 1 Vulkan devices:\nggml_vulkan: 0 = AMD Radeon RX 6600 XT (AMD proprietary driver) | uma: 0\n";
        assert_eq!(
            parse_device_info(log),
            Some(DeviceInfo {
                name: "AMD Radeon RX 6600 XT".to_string(),
                backend: "vulkan",
            })
        );
    }

    #[test]
    fn resolve_device_forces_cpu_when_gpu_requested_without_the_vulkan_loader() {
        assert_eq!(resolve_device(WhisperDevice::Gpu, false), WhisperDevice::Cpu);
    }

    #[test]
    fn resolve_device_keeps_gpu_when_the_vulkan_loader_is_present() {
        assert_eq!(resolve_device(WhisperDevice::Gpu, true), WhisperDevice::Gpu);
    }

    #[test]
    fn resolve_device_leaves_an_explicit_cpu_choice_alone() {
        assert_eq!(resolve_device(WhisperDevice::Cpu, false), WhisperDevice::Cpu);
        assert_eq!(resolve_device(WhisperDevice::Cpu, true), WhisperDevice::Cpu);
    }

    #[test]
    fn vulkan_loader_present_at_is_false_when_neither_system32_nor_the_bundled_bin_has_it() {
        let root = scratch_dir("vulkan-absent");
        std::fs::create_dir_all(root.join("System32")).unwrap();
        let bin_dir = root.join("bin");
        std::fs::create_dir_all(&bin_dir).unwrap();

        assert!(!vulkan_loader_present_at(
            root.to_str().unwrap(),
            &bin_dir.join("whisper-cli.exe")
        ));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn vulkan_loader_present_at_is_true_with_the_dll_in_system32() {
        let root = scratch_dir("vulkan-present-system32");
        std::fs::create_dir_all(root.join("System32")).unwrap();
        std::fs::write(root.join("System32").join("vulkan-1.dll"), b"stub").unwrap();
        let bin_dir = root.join("bin");
        std::fs::create_dir_all(&bin_dir).unwrap();

        assert!(vulkan_loader_present_at(
            root.to_str().unwrap(),
            &bin_dir.join("whisper-cli.exe")
        ));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn vulkan_loader_present_at_is_true_with_the_dll_bundled_next_to_whisper_cli() {
        let root = scratch_dir("vulkan-present-bundled");
        std::fs::create_dir_all(root.join("System32")).unwrap();
        let bin_dir = root.join("bin");
        std::fs::create_dir_all(&bin_dir).unwrap();
        std::fs::write(bin_dir.join("vulkan-1.dll"), b"stub").unwrap();

        assert!(vulkan_loader_present_at(
            root.to_str().unwrap(),
            &bin_dir.join("whisper-cli.exe")
        ));
        let _ = std::fs::remove_dir_all(&root);
    }

    fn scratch_dir(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("syv-vulkan-probe-test-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        dir
    }

    #[test]
    fn falls_back_to_cpu_when_no_vulkan_device_line_is_present() {
        let log = "whisper_init_from_file_with_params_no_state: loading model from 'ggml-base.bin'\n";
        let info = parse_device_info(log).unwrap();
        assert_eq!(info.backend, "cpu");
        assert!(!info.name.is_empty());
    }

    #[test]
    fn forces_the_selected_language_flag() {
        assert_eq!(
            args_for(WhisperLanguage::Id)
                .windows(2)
                .find(|pair| pair[0] == "--language"),
            Some(&["--language".to_string(), "id".to_string()][..])
        );
        assert_eq!(
            args_for(WhisperLanguage::En)
                .windows(2)
                .find(|pair| pair[0] == "--language"),
            Some(&["--language".to_string(), "en".to_string()][..])
        );
    }

    #[test]
    fn omits_the_language_flag_for_auto_detection() {
        assert!(!args_for(WhisperLanguage::Auto).iter().any(|arg| arg == "--language"));
    }

    #[test]
    fn seeds_the_indonesian_prompt_when_language_is_id() {
        assert_eq!(
            args_for(WhisperLanguage::Id)
                .windows(2)
                .find(|pair| pair[0] == "--prompt"),
            Some(&["--prompt".to_string(), INDONESIAN_PROMPT.to_string()][..])
        );
    }

    #[test]
    fn omits_the_prompt_for_auto_and_english() {
        assert!(!args_for(WhisperLanguage::Auto).iter().any(|arg| arg == "--prompt"));
        assert!(!args_for(WhisperLanguage::En).iter().any(|arg| arg == "--prompt"));
    }

    #[test]
    fn appends_project_keywords_to_the_indonesian_prompt() {
        let args = keyword_args_for(
            WhisperLanguage::Id,
            WhisperDevice::Gpu,
            &NoiseSettings::default(),
            Some("SuperVOOC, GadgetGaul"),
        );
        let prompt = args.windows(2).find(|pair| pair[0] == "--prompt").map(|pair| &pair[1]);
        assert_eq!(
            prompt,
            Some(&format!("{INDONESIAN_PROMPT} Kata kunci: SuperVOOC, GadgetGaul.").to_string())
        );
    }

    #[test]
    fn blank_or_missing_keywords_leave_the_base_prompt_untouched() {
        for keywords in [None, Some(""), Some("   ")] {
            let args = keyword_args_for(
                WhisperLanguage::Id,
                WhisperDevice::Gpu,
                &NoiseSettings::default(),
                keywords,
            );
            let prompt = args
                .windows(2)
                .find(|pair| pair[0] == "--prompt")
                .map(|pair| pair[1].clone());
            assert_eq!(prompt, Some(INDONESIAN_PROMPT.to_string()));
        }
    }

    #[test]
    fn keywords_never_surface_without_the_indonesian_prompt() {
        for language in [WhisperLanguage::Auto, WhisperLanguage::En] {
            let args = keyword_args_for(language, WhisperDevice::Gpu, &NoiseSettings::default(), Some("Brand"));
            assert!(!args.iter().any(|arg| arg == "--prompt"));
        }
    }

    #[test]
    fn normalizes_known_profanity_near_misses() {
        assert_eq!(
            normalize_indonesian_slang("itu cok si alpi, CO"),
            "itu cok si alpi, cok"
        );
        assert_eq!(normalize_indonesian_slang("Nasis banget"), "najis banget");
        assert_eq!(
            normalize_indonesian_slang("Majis banget ini game"),
            "najis banget ini game"
        );
    }

    #[test]
    fn leaves_unrelated_real_words_alone() {
        assert_eq!(normalize_indonesian_slang("kamu dulu, adik"), "kamu dulu, adik");
        assert_eq!(normalize_indonesian_slang("cowok itu"), "cowok itu");
    }

    #[test]
    fn requests_progress_lines_from_the_cli() {
        // -pp is off by default: without it whisper prints no `progress = N%` lines at all.
        assert!(args_for(WhisperLanguage::Auto).iter().any(|arg| arg == "-pp"));
    }

    #[test]
    fn vad_on_passes_the_vad_model_and_thresholds() {
        let args = noise_args_for(WhisperLanguage::Auto, &NoiseSettings::default());
        let pair = |flag: &str| args.windows(2).find(|pair| pair[0] == flag).map(|pair| pair[1].clone());
        assert!(args.iter().any(|arg| arg == "--vad"));
        assert_eq!(pair("--vad-model"), Some("models/ggml-silero-v5.1.2.bin".to_string()));
        assert_eq!(pair("-vt"), Some("0.5".to_string()));
        assert_eq!(pair("-vsd"), Some("100".to_string()));
        assert_eq!(pair("-nth"), Some("0.6".to_string()));
    }

    #[test]
    fn vad_off_passes_no_vad_flags_but_keeps_no_speech_threshold() {
        let settings = NoiseSettings {
            vad_enabled: false,
            ..NoiseSettings::default()
        };
        let args = noise_args_for(WhisperLanguage::Auto, &settings);
        assert!(!args.iter().any(|arg| arg == "--vad"));
        assert!(!args.iter().any(|arg| arg == "--vad-model"));
        assert!(!args.iter().any(|arg| arg == "-vt"));
        assert!(!args.iter().any(|arg| arg == "-vsd"));
        assert!(args.windows(2).any(|pair| pair[0] == "-nth" && pair[1] == "0.6"));
    }

    #[test]
    fn custom_thresholds_reach_the_cli_verbatim() {
        let settings = NoiseSettings {
            vad_threshold: 0.25,
            no_speech_threshold: 0.8,
            ..NoiseSettings::default()
        };
        let args = noise_args_for(WhisperLanguage::Auto, &settings);
        assert!(args.windows(2).any(|pair| pair[0] == "-vt" && pair[1] == "0.25"));
        assert!(args.windows(2).any(|pair| pair[0] == "-nth" && pair[1] == "0.8"));
    }

    fn extract_args_for(denoise: bool) -> Vec<String> {
        extract_args(Path::new("video.mp4"), Path::new("audio.wav"), denoise)
            .iter()
            .map(|arg| arg.to_string_lossy().into_owned())
            .collect()
    }

    #[test]
    fn denoise_adds_the_fftdn_prefilter_to_the_extract() {
        let args = extract_args_for(true);
        assert!(
            args.windows(2)
                .any(|pair| pair[0] == "-af" && pair[1] == "afftdn=nr=12:tn=1")
        );
    }

    #[test]
    fn denoise_off_keeps_the_plain_extract() {
        let args = extract_args_for(false);
        assert!(!args.iter().any(|arg| arg == "-af"));
        assert!(!args.iter().any(|arg| arg.starts_with("afftdn")));
    }

    /// `ffmpeg` runs via `Command::args`, never a shell, so a path with shell metacharacters
    /// (from a hostile upload's client filename, which flows into the video path) must reach the
    /// child process as one literal argument rather than being interpreted.
    #[test]
    fn hostile_video_path_characters_pass_through_as_one_literal_argument() {
        let hostile = Path::new("storage/app/videos/1/$(rm -rf /);`id`;clip'\".mp4");
        let args = extract_args(hostile, Path::new("audio.wav"), false);

        let count = args
            .iter()
            .filter(|arg| arg.to_string_lossy().contains("rm -rf"))
            .count();
        assert_eq!(count, 1, "the hostile path must appear as exactly one literal argument");
        assert!(args.iter().any(|arg| arg == hostile.as_os_str()));
    }

    // Trimmed copy of whisper-cli v1.7 stderr while decoding: progress lines are
    // `\r`-padded and mix integer and decimal percents.
    const PROGRESS_STDERR: &str = "\
whisper_init_from_file_with_params_no_state: loading model from 'models/ggml-small.bin'\n\
whisper_model_load: n_layers = 24\n\
\rprogress = 0%\n\
\rprogress = 12.5%\n\
whisper_print_segment_callback: [00:00:01.000 --> 00:00:02.000]  Hello\n\
\rprogress =   47%\n\
\rprogress = 100.0%\n";

    #[test]
    fn parses_every_progress_percent_from_captured_stderr() {
        let percents: Vec<f32> = PROGRESS_STDERR.lines().filter_map(parse_progress_line).collect();

        assert_eq!(percents, vec![0.0, 12.5, 47.0, 100.0]);
    }

    #[test]
    fn ignores_lines_that_are_not_progress() {
        for line in [
            "whisper_model_load: n_layers = 24",
            "load_progress = 5%",
            "progress",
            "progress =",
            "progress = %",
            "progress = 1.2.3%",
            "progress = 150%",
            "",
        ] {
            assert_eq!(parse_progress_line(line), None, "line: {line:?}");
        }
    }

    #[test]
    fn falls_back_to_no_progress_for_an_older_silent_binary() {
        // Older builds print load logs only — the UI must fall back to
        // indeterminate instead of inventing a percent.
        let silent = "\
whisper_init_from_file_with_params_no_state: loading model from 'ggml-base.bin'\n\
whisper_backend_init: WHISPER_COREML = 0\n\
main: processing audio.wav\n";
        assert!(silent.lines().all(|line| parse_progress_line(line).is_none()));
    }
}
