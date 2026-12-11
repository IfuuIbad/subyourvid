use crate::support::subtitle::document::SubtitleDocument;
use crate::support::subtitle::frame::Fps;

/// SRT blocks: index, `HH:MM:SS,mmm --> HH:MM:SS,mmm`, text, blank line.
pub fn to_srt(document: &SubtitleDocument) -> String {
    let mut out = String::new();
    for (index, cue) in document.cues.iter().enumerate() {
        out.push_str(&format!(
            "{index}\n{start} --> {end}\n{text}\n\n",
            index = index + 1,
            start = timestamp(&document.fps, cue.start_frame, ','),
            end = timestamp(&document.fps, cue.end_frame, ','),
            text = normalized(&cue.text),
        ));
    }
    out
}

/// WebVTT: `WEBVTT` header, then dot-decimal cue blocks (identifiers optional).
pub fn to_vtt(document: &SubtitleDocument) -> String {
    let mut out = String::from("WEBVTT\n\n");
    for cue in &document.cues {
        out.push_str(&format!(
            "{start} --> {end}\n{text}\n\n",
            start = timestamp(&document.fps, cue.start_frame, '.'),
            end = timestamp(&document.fps, cue.end_frame, '.'),
            text = normalized(&cue.text),
        ));
    }
    out
}

/// `HH:MM:SS{decimal}mmm` from exact frame timing (SRT comma, VTT dot).
fn timestamp(fps: &Fps, frame: i64, decimal: char) -> String {
    let total_ms = (fps.to_seconds(frame.max(0)) * 1000.0).round() as i64;
    format!(
        "{:02}:{:02}:{:02}{}{:03}",
        total_ms / 3_600_000,
        (total_ms / 60_000) % 60,
        (total_ms / 1000) % 60,
        decimal,
        total_ms % 1000,
    )
}

fn normalized(text: &str) -> String {
    text.replace("\r\n", "\n").replace('\r', "\n")
}

#[cfg(test)]
mod tests {
    use regex::Regex;

    use super::*;

    /// 3-cue NTSC doc: multiline text, Indonesian + emoji, and the far-out
    /// frame edge (30000 frames is exactly 1001s at 30000/1001 fps).
    fn golden_document() -> SubtitleDocument {
        let mut document = SubtitleDocument::new(Fps::from_float(29.97).unwrap());
        document.add_cue(0, 30, "Halo, dunia! 👋\nApa kabar?").unwrap();
        document.add_cue(30, 90, "Selamat datang di SubYourVid").unwrap();
        document.add_cue(30000, 30060, "Lompatan besar 🚀").unwrap();
        document
    }

    #[test]
    fn to_srt_golden_multiline_unicode_and_ntsc_edges() {
        let srt = to_srt(&golden_document());
        assert_eq!(
            srt,
            "1\n\
             00:00:00,000 --> 00:00:01,001\n\
             Halo, dunia! 👋\n\
             Apa kabar?\n\
             \n\
             2\n\
             00:00:01,001 --> 00:00:03,003\n\
             Selamat datang di SubYourVid\n\
             \n\
             3\n\
             00:16:41,000 --> 00:16:43,002\n\
             Lompatan besar 🚀\n\
             \n"
        );
    }

    #[test]
    fn to_vtt_golden_webvtt_header_and_dot_timestamps() {
        let vtt = to_vtt(&golden_document());
        assert_eq!(
            vtt,
            "WEBVTT\n\
             \n\
             00:00:00.000 --> 00:00:01.001\n\
             Halo, dunia! 👋\n\
             Apa kabar?\n\
             \n\
             00:00:01.001 --> 00:00:03.003\n\
             Selamat datang di SubYourVid\n\
             \n\
             00:16:41.000 --> 00:16:43.002\n\
             Lompatan besar 🚀\n\
             \n"
        );
        assert!(vtt.starts_with("WEBVTT\n\n"));
    }

    /// Golden pair with the import parsers: tests/fixtures/golden.srt and
    /// golden.ass are what the app exports, and subtitleImport.test.ts proves
    /// they re-import into the same cues. Keep the files byte-identical.
    #[test]
    fn to_srt_matches_the_golden_fixture_file() {
        assert_eq!(
            to_srt(&golden_document()),
            include_str!("../../tests/fixtures/golden.srt")
        );
    }

    #[test]
    fn ass_render_matches_the_golden_fixture_file() {
        let ass = crate::support::subtitle::ass::render(
            &golden_document(),
            &crate::support::subtitle::style::TextStyle::default(),
            crate::support::subtitle::ass::AssLayout::LANDSCAPE_1080P,
        );
        assert_eq!(ass, include_str!("../../tests/fixtures/golden.ass"));
    }

    #[test]
    fn srt_blocks_match_the_basic_regex_structure() {
        let srt = to_srt(&golden_document());
        let block =
            Regex::new(r"(?m)^(\d+)\n(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\n([\s\S]*?)\n\n").unwrap();
        let blocks: Vec<_> = block.captures_iter(&srt).collect();

        assert_eq!(blocks.len(), 3);
        assert_eq!(blocks[0].get(2).unwrap().as_str(), "00:00:00,000");
        assert_eq!(blocks[1].get(2).unwrap().as_str(), "00:00:01,001");
        assert_eq!(blocks[2].get(3).unwrap().as_str(), "00:16:43,002");
        assert_eq!(blocks[0].get(4).unwrap().as_str(), "Halo, dunia! 👋\nApa kabar?");
    }
}
