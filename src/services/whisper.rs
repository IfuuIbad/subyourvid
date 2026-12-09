//! whisper.cpp transcription: run the CLI on a video's audio and turn its JSON
//! output into frame-aligned subtitle cues.
//!
//! Manual smoke run (not CI): `cargo run -- model:download small`, upload a ~10s
//! clip via `POST /api/projects`, then `POST /api/projects/{id}/transcribe`
//! `{"model":"small"}` and poll `GET /api/projects/{id}/transcribe` until `done`.

use std::path::Path;
use std::process::Command;
use std::str::FromStr;

use laravel::console::clap;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

use crate::config::services::Whisper;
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

#[derive(Debug, thiserror::Error)]
pub enum WhisperError {
    #[error("whisper.cpp failed: {0}")]
    Process(String),
    #[error("whisper model `{0}` is not downloaded; run `model:download {0}`")]
    MissingModel(&'static str),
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

/// whisper.cpp only reads 16 kHz mono wav, so pull that track out of the source first.
pub fn extract_wav(video: &Path, wav: &Path) -> Result<(), WhisperError> {
    std::fs::create_dir_all(wav.parent().unwrap())?;
    let output = Command::new("ffmpeg")
        .args(["-y", "-hide_banner", "-loglevel", "error"])
        .arg("-i")
        .arg(video)
        .args(["-vn", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le"])
        .arg(wav)
        .output()?;
    if !output.status.success() {
        return Err(WhisperError::Process(format!(
            "ffmpeg could not extract audio: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        )));
    }
    Ok(())
}

/// Runs whisper.cpp on the wav and returns one segment per spoken line.
pub fn transcribe(
    config: &Whisper,
    model: WhisperModel,
    audio: &Path,
    fps: &Fps,
) -> Result<Vec<Segment>, WhisperError> {
    let model_file = Path::new(&config.models_dir).join(model.file_name());
    if !model_file.exists() {
        return Err(WhisperError::MissingModel(model.as_str()));
    }
    // whisper.cpp only writes JSON to `<base>.json`, never stdout.
    let out_base = audio.with_extension("");
    let output = Command::new(&config.bin)
        .arg("-m")
        .arg(&model_file)
        .arg("-f")
        .arg(audio)
        // -ojf: full JSON whose token timings stay raw for future karaoke.
        .args(["-oj", "-ojf"])
        .arg("-of")
        .arg(&out_base)
        .output()?;
    if !output.status.success() {
        return Err(WhisperError::Process(
            String::from_utf8_lossy(&output.stderr).trim().to_string(),
        ));
    }
    parse_cues(&std::fs::read(out_base.with_extension("json"))?, fps)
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
}
