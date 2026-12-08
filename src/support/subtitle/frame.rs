use serde::{Deserialize, Serialize};

/// Frames per second as an exact rational number so NTSC rates stay lossless
/// (30000/1001 instead of 29.97).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Fps {
    pub numerator: u32,
    pub denominator: u32,
}

impl Fps {
    pub fn new(numerator: u32, denominator: u32) -> Option<Fps> {
        if numerator == 0 || denominator == 0 {
            return None;
        }

        Some(Fps { numerator, denominator })
    }

    pub fn integer(fps: u32) -> Option<Fps> {
        if fps == 0 {
            return None;
        }

        Some(Fps {
            numerator: fps,
            denominator: 1,
        })
    }

    /// Snap a decimal frame rate to an exact fraction. NTSC family rates
    /// (23.976, 29.97, 59.94, ...) map to their x000/1001 form.
    pub fn from_float(fps: f64) -> Option<Fps> {
        if !fps.is_finite() || fps <= 0.0 {
            return None;
        }

        const NTSC: [f64; 4] = [24000.0 / 1001.0, 30000.0 / 1001.0, 60000.0 / 1001.0, 120000.0 / 1001.0];

        for rate in NTSC {
            if (fps - rate).abs() < 0.01 {
                return Fps::new((rate * 1001.0).round() as u32, 1001);
            }
        }

        if (fps - fps.round()).abs() < 0.001 {
            return Fps::integer(fps.round() as u32);
        }

        Fps::new((fps * 1000.0).round() as u32, 1000)
    }

    pub fn as_f64(&self) -> f64 {
        self.numerator as f64 / self.denominator as f64
    }

    pub fn to_seconds(&self, frame: i64) -> f64 {
        frame as f64 * self.denominator as f64 / self.numerator as f64
    }

    /// Seconds → nearest frame index (half away from zero).
    pub fn to_frame(&self, seconds: f64) -> i64 {
        (seconds * self.as_f64()).round() as i64
    }

    /// Whole frames per second used for display timecode (29.97 counts as 30).
    pub fn display_rate(&self) -> i64 {
        self.as_f64().round().max(1.0) as i64
    }

    /// Non-drop timecode `HH:MM:SS:FF`.
    pub fn timecode(&self, frame: i64) -> String {
        let frame = frame.max(0);
        let rate = self.display_rate();
        let total_seconds = frame / rate;

        format!(
            "{:02}:{:02}:{:02}:{:02}",
            total_seconds / 3600,
            (total_seconds / 60) % 60,
            total_seconds % 60,
            frame % rate,
        )
    }

    pub fn parse_timecode(&self, timecode: &str) -> Option<i64> {
        let parts: Vec<&str> = timecode.trim().split(':').collect();
        if parts.len() != 4 {
            return None;
        }

        let hours: i64 = parts[0].trim().parse().ok()?;
        let minutes: i64 = parts[1].trim().parse().ok()?;
        let seconds: i64 = parts[2].trim().parse().ok()?;
        let frames: i64 = parts[3].trim().parse().ok()?;
        let rate = self.display_rate();

        if minutes > 59 || seconds > 59 || frames >= rate || hours < 0 || minutes < 0 {
            return None;
        }

        Some(((hours * 3600 + minutes * 60 + seconds) * rate) + frames)
    }

    /// ASS event timestamp `H:MM:SS.CC` (centiseconds, hours unpadded).
    pub fn ass_timestamp(&self, frame: i64) -> String {
        let total_centis = (self.to_seconds(frame.max(0)) * 100.0).round() as i64;
        let centis = total_centis % 100;
        let total_seconds = total_centis / 100;

        format!(
            "{}:{:02}:{:02}.{:02}",
            total_seconds / 3600,
            (total_seconds / 60) % 60,
            total_seconds % 60,
            centis,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ntsc_rates_stay_exact() {
        let fps = Fps::from_float(29.97).unwrap();

        assert_eq!(
            fps,
            Fps {
                numerator: 30000,
                denominator: 1001
            }
        );
        assert_eq!(Fps::from_float(23.976).unwrap().numerator, 24000);
    }

    #[test]
    fn integer_and_invalid_rates() {
        assert_eq!(Fps::from_float(30.0), Fps::integer(30));
        assert!(Fps::from_float(0.0).is_none());
        assert!(Fps::from_float(-24.0).is_none());
        assert!(Fps::from_float(f64::NAN).is_none());
        assert!(Fps::new(30, 0).is_none());
        assert!(Fps::integer(0).is_none());
    }

    #[test]
    fn frame_seconds_roundtrip() {
        let fps = Fps::integer(30).unwrap();

        assert_eq!(fps.to_seconds(90), 3.0);
        assert_eq!(fps.to_frame(3.0), 90);
        assert_eq!(fps.to_frame(1.004), 30);
        assert_eq!(fps.to_frame(0.016), 0);
        assert_eq!(fps.to_frame(0.017), 1);
        assert_eq!(fps.to_frame(-1.0), -30);
    }

    #[test]
    fn ntsc_frame_to_seconds_is_not_29_97_based() {
        let fps = Fps::from_float(29.97).unwrap();

        assert!((fps.to_seconds(30000) - 1001.0).abs() < 1e-9);
        assert_eq!(fps.to_frame(1001.0), 30000);
    }

    #[test]
    fn timecode_formats_and_parses() {
        let fps = Fps::integer(30).unwrap();

        assert_eq!(fps.timecode(0), "00:00:00:00");
        assert_eq!(fps.timecode(29), "00:00:00:29");
        assert_eq!(fps.timecode(30), "00:00:01:00");
        assert_eq!(fps.timecode(30 * 3661 + 17), "01:01:01:17");

        assert_eq!(fps.parse_timecode("00:00:01:00"), Some(30));
        assert_eq!(fps.parse_timecode("01:01:01:17"), Some(30 * 3661 + 17));
        assert_eq!(fps.parse_timecode("00:00:00:30"), None);
        assert_eq!(fps.parse_timecode("00:60:00:00"), None);
        assert_eq!(fps.parse_timecode("bogus"), None);
    }

    #[test]
    fn timecode_snaps_to_display_rate_for_ntsc() {
        let fps = Fps::from_float(29.97).unwrap();

        assert_eq!(fps.display_rate(), 30);
        assert_eq!(fps.timecode(30), "00:00:01:00");
    }

    #[test]
    fn ass_timestamp_uses_centiseconds() {
        let fps = Fps::integer(30).unwrap();

        assert_eq!(fps.ass_timestamp(0), "0:00:00.00");
        assert_eq!(fps.ass_timestamp(15), "0:00:00.50");
        assert_eq!(fps.ass_timestamp(30), "0:00:01.00");
        assert_eq!(fps.ass_timestamp(3600 * 30), "1:00:00.00");
    }

    #[test]
    fn ass_timestamp_rounds_ntsc_centiseconds() {
        let fps = Fps::from_float(29.97).unwrap();

        assert_eq!(fps.ass_timestamp(1), "0:00:00.03");
        assert_eq!(fps.ass_timestamp(30000), "0:16:41.00");
    }

    #[test]
    fn negative_frames_clamp_to_zero() {
        let fps = Fps::integer(24).unwrap();

        assert_eq!(fps.timecode(-10), "00:00:00:00");
        assert_eq!(fps.ass_timestamp(-10), "0:00:00.00");
    }
}
