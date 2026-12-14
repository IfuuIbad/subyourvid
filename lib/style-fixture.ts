import type { CueStyle, TextStyle } from './style';

// Pasted verbatim from Rust serde_json output (src/support/subtitle/style.rs,
// the data of test `cue_style_overlays_only_set_fields`, emitted via
// serde_json::to_string_pretty). Regenerate from Rust before editing.
export const baseFixture: TextStyle = {
    fontFamily: 'Arial',
    fontSize: 48,
    bold: false,
    italic: false,
    primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
    outlineWidth: 2.0,
    alignment: 'BottomCenter',
    marginV: 60,
    effects: [],
    inTransition: { kind: 'none', durationFrames: 5 },
    outTransition: { kind: 'none', durationFrames: 5 },
    scale: 1.0,
    rotation: 0,
    opacity: 1.0,
};

export const overrideFixture: CueStyle = {
    fontSize: 64,
    primaryColor: { red: 255, green: 0, blue: 0, alpha: 255 },
};

export const resolvedFixture: TextStyle = {
    fontFamily: 'Arial',
    fontSize: 64,
    bold: false,
    italic: false,
    primaryColor: { red: 255, green: 0, blue: 0, alpha: 255 },
    outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
    backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
    outlineWidth: 2.0,
    alignment: 'BottomCenter',
    marginV: 60,
    effects: [],
    inTransition: { kind: 'none', durationFrames: 5 },
    outTransition: { kind: 'none', durationFrames: 5 },
    scale: 1.0,
    rotation: 0,
    opacity: 1.0,
};
