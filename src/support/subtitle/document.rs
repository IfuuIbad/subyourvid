use serde::{Deserialize, Serialize};

use super::avatar::AvatarDisplayMode;
use super::frame::Fps;
use super::style::{CuePlacement, CueStyle, Position, TextStyle};

pub const DOCUMENT_VERSION: u32 = 1;

/// Bounds on the document-level speaker roster (default: Pembicara A/B).
pub const MIN_SPEAKERS: usize = 2;
pub const MAX_SPEAKERS: usize = 8;

/// One speaker row: timeline label/color plus a per-speaker theme bundle that
/// writes through to the speaker's cues (per-cue overrides win). Mirrors
/// lib/speakers.ts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct Speaker {
    pub id: u64,
    pub name: String,
    /// Timeline row/bar color as `#rrggbb` or `#rrggbbaa`.
    #[serde(default)]
    pub color: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub theme: Option<CueStyle>,
    /// Uploaded PNG/WebP avatar image path, served via the project's avatar route.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub avatar_path: Option<String>,
    /// Ratio of frame width/height (0-1); absent = `avatar::default_avatar_position`.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub avatar_position: Option<Position>,
    /// Ratio of frame height (0-1); absent = `avatar::DEFAULT_AVATAR_SIZE`.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub avatar_size: Option<f32>,
    /// What shows in the video for this speaker; absent = no overlay at all.
    #[serde(default, skip_serializing_if = "is_subtitle_mode")]
    pub display_mode: AvatarDisplayMode,
}

fn is_subtitle_mode(mode: &AvatarDisplayMode) -> bool {
    *mode == AvatarDisplayMode::Subtitle
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Cue {
    pub id: u64,
    /// Inclusive start frame.
    pub start_frame: i64,
    /// Exclusive end frame.
    pub end_frame: i64,
    pub text: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub style: Option<CueStyle>,
    /// Owning speaker row; absent = unassigned.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub speaker_id: Option<u64>,
    /// Auto-detected speaker label awaiting user confirmation; a manual
    /// assignment clears it (mirrors lib/subtitle.ts `speakerSuggested`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub speaker_suggested: Option<bool>,
    /// Screen placement; absent = the theme's own alignment.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub placement: Option<CuePlacement>,
}

impl Cue {
    pub fn duration(&self) -> i64 {
        self.end_frame - self.start_frame
    }

    pub fn contains(&self, frame: i64) -> bool {
        frame >= self.start_frame && frame < self.end_frame
    }
}

#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum SubtitleError {
    #[error("cue {0} not found")]
    CueNotFound(u64),
    #[error("no cue after cue {0} to merge with")]
    NoNextCue(u64),
    #[error("invalid cue timing: start {start} must be >= 0 and < end {end}")]
    InvalidTiming { start: i64, end: i64 },
    #[error("frame {0} must lie strictly inside the cue")]
    SplitOutsideCue(i64),
    #[error("shifting by {delta} would move a cue before frame 0")]
    ShiftBeforeZero { delta: i64 },
    #[error("invalid fps: {numerator}/{denominator} must both be non-zero")]
    InvalidFps { numerator: u32, denominator: u32 },
    #[error("cues not sorted by (startFrame, id) at index {0}")]
    UnsortedCues(usize),
    #[error("speakers must be {MIN_SPEAKERS}..={MAX_SPEAKERS}, got {0}")]
    InvalidSpeakerCount(usize),
    #[error("duplicate speaker id {0}")]
    DuplicateSpeaker(u64),
    #[error("cue {cue} references unknown speaker {speaker}")]
    UnknownSpeaker { cue: u64, speaker: u64 },
}

/// Single source of truth for subtitle content: every timing is an integer
/// frame index, never a float. Cue list stays sorted by (start_frame, id).
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubtitleDocument {
    pub version: u32,
    pub fps: Fps,
    /// Base style for cues without a per-cue override.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub base_style: Option<TextStyle>,
    /// 2..8 speaker rows; absent = the legacy single cue track.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub speakers: Option<Vec<Speaker>>,
    pub cues: Vec<Cue>,
    #[serde(skip)]
    next_id: u64,
}

impl PartialEq for SubtitleDocument {
    fn eq(&self, other: &Self) -> bool {
        self.version == other.version
            && self.fps == other.fps
            && self.base_style == other.base_style
            && self.speakers == other.speakers
            && self.cues == other.cues
    }
}

impl SubtitleDocument {
    pub fn new(fps: Fps) -> SubtitleDocument {
        SubtitleDocument {
            version: DOCUMENT_VERSION,
            fps,
            base_style: None,
            speakers: None,
            cues: Vec::new(),
            next_id: 1,
        }
    }

    /// Rejects a document that bypassed the mutators: bad fps, invalid cue
    /// timing, or cues out of (start_frame, id) order.
    pub fn validate(&self) -> Result<(), SubtitleError> {
        if Fps::new(self.fps.numerator, self.fps.denominator).is_none() {
            return Err(SubtitleError::InvalidFps {
                numerator: self.fps.numerator,
                denominator: self.fps.denominator,
            });
        }
        for cue in &self.cues {
            validate_timing(cue.start_frame, cue.end_frame)?;
        }
        for (index, pair) in self.cues.windows(2).enumerate() {
            if (pair[0].start_frame, pair[0].id) > (pair[1].start_frame, pair[1].id) {
                return Err(SubtitleError::UnsortedCues(index));
            }
        }
        if let Some(speakers) = &self.speakers {
            if !(MIN_SPEAKERS..=MAX_SPEAKERS).contains(&speakers.len()) {
                return Err(SubtitleError::InvalidSpeakerCount(speakers.len()));
            }
            for (index, speaker) in speakers.iter().enumerate() {
                if speakers[..index].iter().any(|other| other.id == speaker.id) {
                    return Err(SubtitleError::DuplicateSpeaker(speaker.id));
                }
            }
            for cue in &self.cues {
                let unknown = cue
                    .speaker_id
                    .filter(|id| !speakers.iter().any(|speaker| speaker.id == *id));
                if let Some(speaker_id) = unknown {
                    return Err(SubtitleError::UnknownSpeaker {
                        cue: cue.id,
                        speaker: speaker_id,
                    });
                }
            }
        }

        Ok(())
    }

    pub fn add_cue(&mut self, start_frame: i64, end_frame: i64, text: impl Into<String>) -> Result<u64, SubtitleError> {
        validate_timing(start_frame, end_frame)?;
        let id = self.take_next_id();

        self.insert_sorted(Cue {
            id,
            start_frame,
            end_frame,
            text: text.into(),
            style: None,
            speaker_id: None,
            speaker_suggested: None,
            placement: None,
        });

        Ok(id)
    }

    pub fn remove_cue(&mut self, id: u64) -> Result<Cue, SubtitleError> {
        let index = self.index_of(id).ok_or(SubtitleError::CueNotFound(id))?;

        Ok(self.cues.remove(index))
    }

    pub fn cue(&self, id: u64) -> Option<&Cue> {
        self.cues.iter().find(|cue| cue.id == id)
    }

    pub fn update_text(&mut self, id: u64, text: impl Into<String>) -> Result<(), SubtitleError> {
        let cue = self
            .cues
            .iter_mut()
            .find(|cue| cue.id == id)
            .ok_or(SubtitleError::CueNotFound(id))?;
        cue.text = text.into();

        Ok(())
    }

    pub fn set_style(&mut self, id: u64, style: Option<CueStyle>) -> Result<(), SubtitleError> {
        let cue = self
            .cues
            .iter_mut()
            .find(|cue| cue.id == id)
            .ok_or(SubtitleError::CueNotFound(id))?;
        cue.style = style.filter(|style| !style.is_empty());

        Ok(())
    }

    pub fn set_timing(&mut self, id: u64, start_frame: i64, end_frame: i64) -> Result<(), SubtitleError> {
        validate_timing(start_frame, end_frame)?;
        let cue = self
            .cues
            .iter_mut()
            .find(|cue| cue.id == id)
            .ok_or(SubtitleError::CueNotFound(id))?;
        cue.start_frame = start_frame;
        cue.end_frame = end_frame;
        self.sort_cues();

        Ok(())
    }

    /// Drag a cue to a new position while preserving its duration.
    pub fn move_cue(&mut self, id: u64, new_start: i64) -> Result<(), SubtitleError> {
        let cue = self
            .cues
            .iter_mut()
            .find(|cue| cue.id == id)
            .ok_or(SubtitleError::CueNotFound(id))?;
        let duration = cue.duration();
        validate_timing(new_start, new_start + duration)?;
        cue.start_frame = new_start;
        cue.end_frame = new_start + duration;
        self.sort_cues();

        Ok(())
    }

    /// Split a cue at `at_frame`, dividing its text at the nearest word
    /// boundary proportional to time. Returns `(left_id, right_id)`; the
    /// left half keeps the original id.
    pub fn split_cue(&mut self, id: u64, at_frame: i64) -> Result<(u64, u64), SubtitleError> {
        let index = self.index_of(id).ok_or(SubtitleError::CueNotFound(id))?;
        let original = self.cues[index].clone();

        if at_frame <= original.start_frame || at_frame >= original.end_frame {
            return Err(SubtitleError::SplitOutsideCue(at_frame));
        }

        let ratio = (at_frame - original.start_frame) as f64 / original.duration() as f64;
        let (left_text, right_text) = split_text(&original.text, ratio);
        let right_id = self.take_next_id();

        self.cues[index].end_frame = at_frame;
        self.cues[index].text = left_text;
        self.insert_sorted(Cue {
            id: right_id,
            start_frame: at_frame,
            end_frame: original.end_frame,
            text: right_text,
            style: original.style,
            speaker_id: original.speaker_id,
            speaker_suggested: original.speaker_suggested,
            placement: original.placement,
        });

        Ok((id, right_id))
    }

    /// Merge a cue with the next one in playback order.
    pub fn merge_with_next(&mut self, id: u64) -> Result<(), SubtitleError> {
        let index = self.index_of(id).ok_or(SubtitleError::CueNotFound(id))?;
        if index + 1 >= self.cues.len() {
            return Err(SubtitleError::NoNextCue(id));
        }

        let next = self.cues.remove(index + 1);
        let cue = &mut self.cues[index];

        cue.end_frame = next.end_frame;
        cue.text = join_text(&cue.text, &next.text);
        if cue.style.is_none() {
            cue.style = next.style;
        }

        Ok(())
    }

    /// Shift every cue by a frame delta (negative moves earlier).
    pub fn shift_all(&mut self, delta: i64) -> Result<(), SubtitleError> {
        if delta < 0 && self.cues.iter().any(|cue| cue.start_frame + delta < 0) {
            return Err(SubtitleError::ShiftBeforeZero { delta });
        }

        for cue in &mut self.cues {
            cue.start_frame += delta;
            cue.end_frame += delta;
        }
        self.sort_cues();

        Ok(())
    }

    /// Cut the output range [start, end) out of the timeline: cues inside the
    /// cut drop away, overlapping cues clamp to the remaining bounds, and cues
    /// after the cut shift left by its length.
    pub fn cut_range(&mut self, start: i64, end: i64) -> Result<(), SubtitleError> {
        validate_timing(start, end)?;
        let cut = end - start;
        if self
            .cues
            .iter()
            .any(|cue| cue.start_frame >= end && cue.start_frame - cut < 0)
        {
            return Err(SubtitleError::ShiftBeforeZero { delta: -cut });
        }
        let mut kept = Vec::with_capacity(self.cues.len());
        for cue in self.cues.drain(..) {
            if cue.end_frame <= start {
                kept.push(cue);
            } else if cue.start_frame >= end {
                kept.push(Cue {
                    start_frame: cue.start_frame - cut,
                    end_frame: cue.end_frame - cut,
                    ..cue
                });
            } else if cue.start_frame >= start && cue.end_frame <= end {
                continue;
            } else if cue.start_frame < start {
                kept.push(Cue {
                    end_frame: (cue.end_frame - cut).max(start),
                    ..cue
                });
            } else {
                kept.push(Cue {
                    start_frame: start,
                    end_frame: cue.end_frame - cut,
                    ..cue
                });
            }
        }
        self.cues = kept;
        self.sort_cues();
        Ok(())
    }

    /// Pairs of cue ids whose ranges overlap (end is exclusive).
    pub fn overlaps(&self) -> Vec<(u64, u64)> {
        self.cues
            .windows(2)
            .filter(|pair| pair[0].end_frame > pair[1].start_frame)
            .map(|pair| (pair[0].id, pair[1].id))
            .collect()
    }

    pub fn total_span(&self) -> Option<(i64, i64)> {
        let first = self.cues.first()?;
        let last = self.cues.last()?;

        Some((first.start_frame, last.end_frame))
    }

    pub fn cue_at(&self, frame: i64) -> Option<&Cue> {
        self.cues.iter().find(|cue| cue.contains(frame))
    }

    fn index_of(&self, id: u64) -> Option<usize> {
        self.cues.iter().position(|cue| cue.id == id)
    }

    fn take_next_id(&mut self) -> u64 {
        let max_used = self.cues.iter().map(|cue| cue.id).max().unwrap_or(0);
        self.next_id = self.next_id.max(max_used + 1);
        let id = self.next_id;
        self.next_id += 1;

        id
    }

    fn insert_sorted(&mut self, cue: Cue) {
        let position = self
            .cues
            .partition_point(|existing| (existing.start_frame, existing.id) < (cue.start_frame, cue.id));
        self.cues.insert(position, cue);
    }

    fn sort_cues(&mut self) {
        self.cues.sort_by_key(|cue| (cue.start_frame, cue.id));
    }
}

fn validate_timing(start_frame: i64, end_frame: i64) -> Result<(), SubtitleError> {
    if start_frame < 0 || start_frame >= end_frame {
        return Err(SubtitleError::InvalidTiming {
            start: start_frame,
            end: end_frame,
        });
    }

    Ok(())
}

fn split_text(text: &str, ratio: f64) -> (String, String) {
    let text = text.trim();
    if text.is_empty() {
        return (String::new(), String::new());
    }

    let chars: Vec<char> = text.chars().collect();
    let mut word_starts = Vec::new();
    let mut inside_word = false;

    for (index, character) in chars.iter().enumerate() {
        if character.is_whitespace() {
            inside_word = false;
        } else if !inside_word {
            word_starts.push(index);
            inside_word = true;
        }
    }

    if word_starts.is_empty() {
        return (text.to_string(), text.to_string());
    }

    let target = (chars.len() as f64 * ratio.clamp(0.0, 1.0)) as usize;
    let mut split_at = word_starts
        .iter()
        .copied()
        .min_by_key(|&index| (index as i64 - target as i64).abs())
        .unwrap_or(0);

    if split_at == 0 {
        if word_starts.len() == 1 {
            return (text.to_string(), text.to_string());
        }
        split_at = word_starts[1];
    }

    (
        chars[..split_at].iter().collect::<String>().trim().to_string(),
        chars[split_at..].iter().collect::<String>().trim().to_string(),
    )
}

fn join_text(left: &str, right: &str) -> String {
    match (left.trim(), right.trim()) {
        ("", right) => right.to_string(),
        (left, "") => left.to_string(),
        (left, right) => format!("{left} {right}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn document() -> SubtitleDocument {
        SubtitleDocument::new(Fps::integer(30).unwrap())
    }

    #[test]
    fn add_cue_assigns_ids_and_stays_sorted() {
        let mut doc = document();

        let second = doc.add_cue(90, 150, "second").unwrap();
        let first = doc.add_cue(0, 60, "first").unwrap();
        let middle = doc.add_cue(60, 90, "middle").unwrap();

        assert_eq!((first, middle, second), (2, 3, 1));
        let texts: Vec<&str> = doc.cues.iter().map(|cue| cue.text.as_str()).collect();
        assert_eq!(texts, ["first", "middle", "second"]);
    }

    #[test]
    fn rejects_invalid_timing() {
        let mut doc = document();

        assert_eq!(
            doc.add_cue(-5, 30, "bad"),
            Err(SubtitleError::InvalidTiming { start: -5, end: 30 }),
        );
        assert_eq!(
            doc.add_cue(30, 30, "bad"),
            Err(SubtitleError::InvalidTiming { start: 30, end: 30 }),
        );
        assert_eq!(
            doc.add_cue(90, 60, "bad"),
            Err(SubtitleError::InvalidTiming { start: 90, end: 60 }),
        );
        assert!(doc.cues.is_empty());
    }

    #[test]
    fn unknown_cue_ids_error() {
        let mut doc = document();
        doc.add_cue(0, 30, "hello").unwrap();

        assert_eq!(doc.remove_cue(99), Err(SubtitleError::CueNotFound(99)));
        assert_eq!(doc.update_text(99, "x"), Err(SubtitleError::CueNotFound(99)));
        assert_eq!(doc.set_timing(99, 0, 30), Err(SubtitleError::CueNotFound(99)));
        assert_eq!(doc.move_cue(99, 0), Err(SubtitleError::CueNotFound(99)));
        assert_eq!(doc.split_cue(99, 10), Err(SubtitleError::CueNotFound(99)));
        assert_eq!(doc.merge_with_next(99), Err(SubtitleError::CueNotFound(99)));
    }

    #[test]
    fn update_text_and_remove() {
        let mut doc = document();
        let id = doc.add_cue(0, 30, "hi").unwrap();

        doc.update_text(id, "hello world").unwrap();
        assert_eq!(doc.cue(id).unwrap().text, "hello world");

        let removed = doc.remove_cue(id).unwrap();
        assert_eq!(removed.text, "hello world");
        assert!(doc.cues.is_empty());
    }

    #[test]
    fn set_timing_reorders_when_needed() {
        let mut doc = document();
        let first = doc.add_cue(0, 30, "a").unwrap();
        let second = doc.add_cue(60, 90, "b").unwrap();

        doc.set_timing(second, 0, 30).unwrap();
        doc.set_timing(first, 60, 90).unwrap();

        assert_eq!(doc.cues[0].id, second);
        assert_eq!(doc.cues[1].id, first);
    }

    #[test]
    fn move_cue_preserves_duration() {
        let mut doc = document();
        let id = doc.add_cue(60, 120, "hello").unwrap();

        doc.move_cue(id, 150).unwrap();

        let cue = doc.cue(id).unwrap();
        assert_eq!((cue.start_frame, cue.end_frame), (150, 210));
        assert_eq!(cue.duration(), 60);

        assert_eq!(
            doc.move_cue(id, -10),
            Err(SubtitleError::InvalidTiming { start: -10, end: 50 })
        );
    }

    #[test]
    fn split_cue_divides_time_and_text_at_word_boundary() {
        let mut doc = document();
        let id = doc.add_cue(0, 60, "hello brave new world").unwrap();

        let (left, right) = doc.split_cue(id, 30).unwrap();

        assert_eq!(left, id);
        assert_ne!(right, id);
        let left_cue = doc.cue(left).unwrap();
        let right_cue = doc.cue(right).unwrap();
        assert_eq!((left_cue.start_frame, left_cue.end_frame), (0, 30));
        assert_eq!((right_cue.start_frame, right_cue.end_frame), (30, 60));
        assert_eq!(left_cue.text, "hello brave");
        assert_eq!(right_cue.text, "new world");
    }

    #[test]
    fn split_rejects_frames_outside_the_cue() {
        let mut doc = document();
        let id = doc.add_cue(30, 60, "x").unwrap();

        assert_eq!(doc.split_cue(id, 30), Err(SubtitleError::SplitOutsideCue(30)));
        assert_eq!(doc.split_cue(id, 60), Err(SubtitleError::SplitOutsideCue(60)));
        assert_eq!(doc.split_cue(id, 10), Err(SubtitleError::SplitOutsideCue(10)));
        assert_eq!(doc.cues.len(), 1);
    }

    #[test]
    fn split_single_word_duplicates_text() {
        let mut doc = document();
        let id = doc.add_cue(0, 30, "subtitle").unwrap();

        let (_, right) = doc.split_cue(id, 15).unwrap();

        assert_eq!(doc.cue(id).unwrap().text, "subtitle");
        assert_eq!(doc.cue(right).unwrap().text, "subtitle");
    }

    #[test]
    fn split_empty_text_stays_empty() {
        let mut doc = document();
        let id = doc.add_cue(0, 30, "").unwrap();

        let (_, right) = doc.split_cue(id, 15).unwrap();

        assert_eq!(doc.cue(id).unwrap().text, "");
        assert_eq!(doc.cue(right).unwrap().text, "");
    }

    #[test]
    fn merge_joins_timing_text_and_style() {
        let mut doc = document();
        let first = doc.add_cue(0, 30, "hello").unwrap();
        let second = doc.add_cue(30, 60, "world").unwrap();
        doc.set_style(
            second,
            Some(CueStyle {
                font_size: Some(64),
                ..CueStyle::default()
            }),
        )
        .unwrap();

        doc.merge_with_next(first).unwrap();

        assert_eq!(doc.cues.len(), 1);
        let merged = doc.cue(first).unwrap();
        assert_eq!((merged.start_frame, merged.end_frame), (0, 60));
        assert_eq!(merged.text, "hello world");
        assert_eq!(merged.style.as_ref().unwrap().font_size, Some(64));
    }

    #[test]
    fn merge_with_missing_next_errors() {
        let mut doc = document();
        let only = doc.add_cue(0, 30, "solo").unwrap();
        let other = doc.add_cue(60, 90, "other").unwrap();

        assert_eq!(doc.merge_with_next(other), Err(SubtitleError::NoNextCue(other)));
        assert_eq!(doc.merge_with_next(only).unwrap(), ());
        assert_eq!(doc.cues.len(), 1);
    }

    #[test]
    fn merge_handles_empty_sides() {
        let mut doc = document();
        let first = doc.add_cue(0, 30, "").unwrap();
        doc.add_cue(30, 60, "world").unwrap();

        doc.merge_with_next(first).unwrap();

        assert_eq!(doc.cue(first).unwrap().text, "world");
    }

    #[test]
    fn shift_all_moves_everything_and_rejects_negative_crossing() {
        let mut doc = document();
        doc.add_cue(60, 90, "a").unwrap();
        doc.add_cue(120, 150, "b").unwrap();

        doc.shift_all(30).unwrap();
        assert_eq!(doc.total_span(), Some((90, 180)));

        doc.shift_all(-90).unwrap();
        assert_eq!(doc.total_span(), Some((0, 90)));

        assert_eq!(doc.shift_all(-1), Err(SubtitleError::ShiftBeforeZero { delta: -1 }),);
        assert_eq!(doc.total_span(), Some((0, 90)));
    }

    #[test]
    fn cut_range_in_the_middle_reconciles_cues() {
        let mut doc = document();
        doc.add_cue(0, 50, "before").unwrap();
        doc.add_cue(60, 120, "left edge").unwrap();
        doc.add_cue(80, 240, "straddle").unwrap();
        doc.add_cue(110, 180, "inside").unwrap();
        doc.add_cue(150, 260, "right edge").unwrap();
        doc.add_cue(250, 300, "after").unwrap();

        doc.cut_range(100, 200).unwrap();

        let spans: Vec<(i64, i64)> = doc.cues.iter().map(|cue| (cue.start_frame, cue.end_frame)).collect();
        assert_eq!(spans, vec![(0, 50), (60, 100), (80, 140), (100, 160), (150, 200)]);
        let texts: Vec<&str> = doc.cues.iter().map(|cue| cue.text.as_str()).collect();
        assert_eq!(texts, ["before", "left edge", "straddle", "right edge", "after"]);
    }

    #[test]
    fn cut_range_at_the_start_edge() {
        let mut doc = document();
        doc.add_cue(0, 30, "inside").unwrap();
        doc.add_cue(30, 80, "spans right edge").unwrap();
        doc.add_cue(50, 100, "at boundary").unwrap();

        doc.cut_range(0, 50).unwrap();

        let spans: Vec<(i64, i64)> = doc.cues.iter().map(|cue| (cue.start_frame, cue.end_frame)).collect();
        assert_eq!(spans, vec![(0, 30), (0, 50)]);
    }

    #[test]
    fn cut_range_at_the_end_edge() {
        let mut doc = document();
        doc.add_cue(0, 50, "ends at cut start").unwrap();
        doc.add_cue(60, 90, "inside").unwrap();
        doc.add_cue(80, 120, "spans right edge").unwrap();
        doc.add_cue(100, 150, "starts at cut end").unwrap();

        doc.cut_range(50, 100).unwrap();

        let spans: Vec<(i64, i64)> = doc.cues.iter().map(|cue| (cue.start_frame, cue.end_frame)).collect();
        assert_eq!(spans, vec![(0, 50), (50, 70), (50, 100)]);
    }

    #[test]
    fn cut_range_can_empty_the_document() {
        let mut doc = document();
        doc.add_cue(20, 80, "only").unwrap();
        doc.cut_range(0, 100).unwrap();
        assert!(doc.cues.is_empty());

        doc.add_cue(0, 30, "exact").unwrap();
        doc.cut_range(0, 30).unwrap();
        assert!(doc.cues.is_empty());
    }

    #[test]
    fn cut_range_rejects_invalid_ranges() {
        let mut doc = document();
        doc.add_cue(0, 30, "kept").unwrap();

        assert_eq!(
            doc.cut_range(30, 30),
            Err(SubtitleError::InvalidTiming { start: 30, end: 30 })
        );
        assert_eq!(
            doc.cut_range(50, 20),
            Err(SubtitleError::InvalidTiming { start: 50, end: 20 })
        );
        assert_eq!(
            doc.cut_range(-10, 30),
            Err(SubtitleError::InvalidTiming { start: -10, end: 30 })
        );
        assert_eq!(doc.cues.len(), 1);
    }

    #[test]
    fn overlaps_reports_intersecting_pairs_only() {
        let mut doc = document();
        doc.add_cue(0, 45, "a").unwrap();
        doc.add_cue(30, 75, "b").unwrap();
        doc.add_cue(75, 100, "c").unwrap();
        doc.add_cue(90, 120, "d").unwrap();

        let mut found = doc.overlaps();
        found.sort();

        assert_eq!(found, vec![(1, 2), (3, 4)]);
    }

    #[test]
    fn adjacent_cues_do_not_overlap() {
        let mut doc = document();
        let first = doc.add_cue(0, 30, "a").unwrap();
        let second = doc.add_cue(30, 60, "b").unwrap();

        assert_eq!(doc.overlaps(), vec![]);
        assert!(doc.cue(first).unwrap().contains(29));
        assert!(!doc.cue(first).unwrap().contains(30));
        assert!(doc.cue(second).unwrap().contains(30));
    }

    #[test]
    fn cue_at_finds_playing_cue_and_none_for_gaps() {
        let mut doc = document();
        doc.add_cue(0, 30, "a").unwrap();
        doc.add_cue(60, 90, "b").unwrap();

        assert_eq!(doc.cue_at(10).map(|cue| cue.text.as_str()), Some("a"));
        assert_eq!(doc.cue_at(75).map(|cue| cue.text.as_str()), Some("b"));
        assert!(doc.cue_at(45).is_none());
        assert!(doc.cue_at(-1).is_none());
    }

    #[test]
    fn ids_never_collide_after_removals() {
        let mut doc = document();
        let first = doc.add_cue(0, 30, "a").unwrap();
        doc.add_cue(60, 90, "b").unwrap();
        doc.remove_cue(first).unwrap();

        let third = doc.add_cue(120, 150, "c").unwrap();

        assert_ne!(third, first);
        assert_eq!(doc.cues.iter().map(|cue| cue.id).collect::<Vec<_>>().len(), 2);
    }

    #[test]
    fn serialization_uses_camel_case_and_skips_internal_state() {
        let mut doc = document();
        let id = doc.add_cue(0, 30, "hello").unwrap();
        doc.set_style(
            id,
            Some(CueStyle {
                font_size: Some(64),
                ..CueStyle::default()
            }),
        )
        .unwrap();

        let json = serde_json::to_string(&doc).unwrap();

        assert!(json.contains(r#""startFrame":0"#));
        assert!(json.contains(r#""endFrame":30"#));
        assert!(!json.contains(r#""fontFamily""#));
        assert!(json.contains(r#""fontSize":64"#));
        assert!(!json.contains("nextId"));

        let restored: SubtitleDocument = serde_json::from_str(&json).unwrap();
        assert_eq!(restored, doc);

        let next = restored_cue_id_after_restore(&restored);
        assert!(next > id);
    }

    fn restored_cue_id_after_restore(doc: &SubtitleDocument) -> u64 {
        let mut doc = doc.clone();
        doc.add_cue(60, 90, "after restore").unwrap();
        doc.cues.last().unwrap().id
    }

    #[test]
    fn roundtrip_preserves_order_and_content() {
        let mut doc = SubtitleDocument::new(Fps::from_float(29.97).unwrap());
        doc.add_cue(0, 45, "halo dunia").unwrap();
        doc.add_cue(45, 90, "selamat datang").unwrap();

        let json = serde_json::to_string_pretty(&doc).unwrap();
        let restored: SubtitleDocument = serde_json::from_str(&json).unwrap();

        assert_eq!(restored, doc);
        assert_eq!(restored.fps.numerator, 30000);
        assert_eq!(restored.version, DOCUMENT_VERSION);
    }

    #[test]
    fn text_split_prefers_boundary_near_target() {
        fn ss(left: &str, right: &str) -> (String, String) {
            (left.to_string(), right.to_string())
        }

        assert_eq!(split_text("one two three four", 0.0), ss("one", "two three four"));
        assert_eq!(split_text("one two three four", 1.0), ss("one two three", "four"));
        assert_eq!(split_text("  padded  text  ", 0.5), ss("padded", "text"));
        assert_eq!(split_text("", 0.5), ss("", ""));
    }

    #[test]
    fn validate_accepts_documents_built_through_mutators() {
        let mut doc = document();
        doc.add_cue(0, 30, "a").unwrap();
        doc.add_cue(30, 60, "b").unwrap();

        assert_eq!(doc.validate(), Ok(()));
    }

    #[test]
    fn validate_rejects_invalid_timing_and_unsorted_cues() {
        let mut doc = document();
        doc.add_cue(0, 30, "a").unwrap();
        doc.add_cue(30, 60, "b").unwrap();

        doc.cues[1].end_frame = 20;
        assert_eq!(doc.validate(), Err(SubtitleError::InvalidTiming { start: 30, end: 20 }));
        doc.cues[1].end_frame = 60;

        doc.cues.swap(0, 1);
        assert_eq!(doc.validate(), Err(SubtitleError::UnsortedCues(0)));
    }

    #[test]
    fn validate_rejects_zero_rate_fps() {
        let mut doc = document();
        doc.fps = Fps {
            numerator: 30,
            denominator: 0,
        };

        assert_eq!(
            doc.validate(),
            Err(SubtitleError::InvalidFps {
                numerator: 30,
                denominator: 0
            })
        );
    }

    fn speaker(id: u64, name: &str) -> Speaker {
        Speaker {
            id,
            name: name.to_string(),
            color: "#60a5fa".to_string(),
            ..Speaker::default()
        }
    }

    #[test]
    fn validate_enforces_speaker_roster_bounds_uniqueness_and_refs() {
        let mut doc = document();
        doc.add_cue(0, 30, "a").unwrap();
        let second = doc.add_cue(30, 60, "b").unwrap();

        doc.speakers = Some(vec![speaker(1, "satu")]);
        assert_eq!(doc.validate(), Err(SubtitleError::InvalidSpeakerCount(1)));

        doc.speakers = Some((1..=9).map(|id| speaker(id, "x")).collect());
        assert_eq!(doc.validate(), Err(SubtitleError::InvalidSpeakerCount(9)));

        doc.speakers = Some(vec![speaker(1, "a"), speaker(1, "b")]);
        assert_eq!(doc.validate(), Err(SubtitleError::DuplicateSpeaker(1)));

        doc.speakers = Some(vec![speaker(1, "a"), speaker(2, "b")]);
        doc.cues[0].speaker_id = Some(1);
        assert_eq!(doc.validate(), Ok(()));

        doc.cues[1].speaker_id = Some(5);
        assert_eq!(
            doc.validate(),
            Err(SubtitleError::UnknownSpeaker {
                cue: second,
                speaker: 5
            })
        );
    }

    #[test]
    fn speakers_placement_and_speaker_ids_roundtrip_the_wire_shape() {
        let mut doc = document();
        let id = doc.add_cue(0, 30, "halo").unwrap();
        doc.speakers = Some(vec![
            Speaker {
                id: 1,
                name: "Pembicara A".to_string(),
                color: "#60a5fa".to_string(),
                theme: Some(CueStyle {
                    font_size: Some(64),
                    ..CueStyle::default()
                }),
                ..Speaker::default()
            },
            speaker(2, "Pembicara B"),
        ]);
        doc.cues[0].speaker_id = Some(1);
        doc.cues[0].placement = Some(CuePlacement::LeftSmall);

        let json = serde_json::to_string(&doc).unwrap();

        assert!(json.contains(r#""speakerId":1"#));
        assert!(json.contains(r#""placement":"leftSmall""#));
        assert!(json.contains(r#""theme":{"fontSize":64}"#));
        assert!(!json.contains(r#""placement":null"#));

        let restored: SubtitleDocument = serde_json::from_str(&json).unwrap();
        assert_eq!(restored, doc);
        assert_eq!(restored.cue(id).unwrap().placement, Some(CuePlacement::LeftSmall));
    }
}
