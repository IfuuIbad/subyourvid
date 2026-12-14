use serde::{Deserialize, Serialize};

/// RGBA color with CSS-style hex parsing and ASS (`&HAABBGGRR`) conversion.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Rgba {
    pub red: u8,
    pub green: u8,
    pub blue: u8,
    pub alpha: u8,
}

impl Rgba {
    pub const WHITE: Rgba = Rgba {
        red: 255,
        green: 255,
        blue: 255,
        alpha: 255,
    };
    pub const BLACK: Rgba = Rgba {
        red: 0,
        green: 0,
        blue: 0,
        alpha: 255,
    };

    /// Accepts `#RGB`, `#RGBA`, `#RRGGBB`, and `#RRGGBBAA`.
    pub fn from_hex(hex: &str) -> Option<Rgba> {
        let hex = hex.trim().strip_prefix('#')?;
        if !hex.chars().all(|c| c.is_ascii_hexdigit()) {
            return None;
        }

        let expand = |c: u8| (c << 4) | c;
        let byte = |i: usize| u8::from_str_radix(&hex[i..i + 2], 16).ok();

        match hex.len() {
            3 | 4 => {
                let mut digits = hex.bytes().map(|b| (b as char).to_digit(16).unwrap() as u8);
                let (r, g, b, a) = (
                    digits.next()?,
                    digits.next()?,
                    digits.next()?,
                    digits.next().unwrap_or(15),
                );

                Some(Rgba {
                    red: expand(r),
                    green: expand(g),
                    blue: expand(b),
                    alpha: expand(a),
                })
            }
            6 => Some(Rgba {
                red: byte(0)?,
                green: byte(2)?,
                blue: byte(4)?,
                alpha: 255,
            }),
            8 => Some(Rgba {
                red: byte(0)?,
                green: byte(2)?,
                blue: byte(4)?,
                alpha: byte(6)?,
            }),
            _ => None,
        }
    }

    pub fn to_hex(&self) -> String {
        format!("#{:02x}{:02x}{:02x}{:02x}", self.red, self.green, self.blue, self.alpha)
    }

    /// ASS stores colors as `&HAABBGGRR` where alpha `00` is fully opaque.
    pub fn ass_color(&self) -> String {
        format!(
            "&H{:02X}{:02X}{:02X}{:02X}",
            255 - self.alpha,
            self.blue,
            self.green,
            self.red,
        )
    }
}

/// Numpad-style subtitle placement (ASS `an` values 1–9).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum Alignment {
    BottomLeft,
    #[default]
    BottomCenter,
    BottomRight,
    MiddleLeft,
    MiddleCenter,
    MiddleRight,
    TopLeft,
    TopCenter,
    TopRight,
}

impl Alignment {
    pub fn ass_value(&self) -> u8 {
        match self {
            Alignment::BottomLeft => 1,
            Alignment::BottomCenter => 2,
            Alignment::BottomRight => 3,
            Alignment::MiddleLeft => 4,
            Alignment::MiddleCenter => 5,
            Alignment::MiddleRight => 6,
            Alignment::TopLeft => 7,
            Alignment::TopCenter => 8,
            Alignment::TopRight => 9,
        }
    }
}

/// Per-cue screen placement (the five stamped positions). Absent placement on
/// a cue keeps the theme's own alignment — documents saved before placements
/// render unchanged. Mirrors lib/style.ts `CuePlacement`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub enum CuePlacement {
    #[default]
    Center,
    Top,
    Bottom,
    LeftSmall,
    RightSmall,
}

impl CuePlacement {
    /// ASS `an` value the placement maps to.
    pub fn alignment(&self) -> Alignment {
        match self {
            CuePlacement::Center => Alignment::MiddleCenter,
            CuePlacement::Top => Alignment::TopCenter,
            CuePlacement::Bottom => Alignment::BottomCenter,
            CuePlacement::LeftSmall => Alignment::MiddleLeft,
            CuePlacement::RightSmall => Alignment::MiddleRight,
        }
    }

    /// Side-small placements shrink the text; the others keep the theme size.
    pub fn font_scale(&self) -> f64 {
        match self {
            CuePlacement::LeftSmall | CuePlacement::RightSmall => 0.6,
            _ => 1.0,
        }
    }
}

/// Per-cue visual effects. Serialized as `{"type": "fadeIn", "ms": 200}`.
/// Fade and glow combine freely; the animated effects (shake, pop, wobble,
/// karaoke, blink, wordBounce, wordGlow) allow ONE per cue — the ASS renderer
/// uses the first.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum Effect {
    FadeIn {
        ms: u16,
    },
    FadeOut {
        ms: u16,
    },
    Glow {
        strength: f32,
    },
    Shake {
        intensity: f32,
    },
    Pop,
    Wobble,
    Karaoke,
    Blink,
    /// Per-word pop-in: scale ramps from 60% to a small overshoot and settles
    /// at 100% (times the static `scale` field), one word at a time.
    WordBounce,
    /// Per-word glow pulse timed to the same char-weighted word boundaries as
    /// karaoke, instead of a sustained per-cue blur.
    WordGlow,
}

/// Default transition length in whole frames when a transition is picked.
pub const DEFAULT_TRANSITION_FRAMES: u16 = 5;

/// How a cue appears / disappears (see docs/effects.md). Serialized
/// lowercase-camel: `slideUp`, `wipeLeft`, ...
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub enum TransitionKind {
    #[default]
    None,
    Fade,
    SlideUp,
    SlideDown,
    WipeLeft,
    ZoomPop,
    Typewriter,
}

/// One side's transition: kind + length in whole frames at the document fps.
/// Serialized as `{"kind": "fade", "durationFrames": 5}`. The default is
/// `none` so documents written before transitions render unchanged.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Transition {
    pub kind: TransitionKind,
    pub duration_frames: u16,
}

impl Default for Transition {
    fn default() -> Self {
        Transition {
            kind: TransitionKind::None,
            duration_frames: DEFAULT_TRANSITION_FRAMES,
        }
    }
}

/// Drag-to-position override: ratio of frame width/height (0–1), not raw
/// pixels, so the same override renders correctly in the preview canvas and
/// in an export frame of a different resolution. Mirrors lib/style.ts `Position`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Position {
    pub x: f32,
    pub y: f32,
}

fn default_scale() -> f32 {
    1.0
}

fn default_opacity() -> f32 {
    1.0
}

/// Full resolved text style. Sizes and margins are expressed against a
/// 1080-height reference and scaled per output layout at render time.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TextStyle {
    pub font_family: String,
    pub font_size: u32,
    pub bold: bool,
    pub italic: bool,
    pub primary_color: Rgba,
    pub outline_color: Rgba,
    pub back_color: Rgba,
    pub outline_width: f32,
    pub alignment: Alignment,
    pub margin_v: u32,
    pub effects: Vec<Effect>,
    #[serde(default)]
    pub in_transition: Transition,
    #[serde(default)]
    pub out_transition: Transition,
    /// Absent = anchor derived from alignment + margin_v (see ass.rs `anchor`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub position: Option<Position>,
    /// AE-style static transform (`\fscx`/`\fscy`): 1.0 = no scaling. Composes
    /// with any animated scale effect (pop, zoom-pop, word bounce).
    #[serde(default = "default_scale")]
    pub scale: f32,
    /// AE-style static transform (`\frz`), degrees. Composes with wobble.
    #[serde(default)]
    pub rotation: f32,
    /// AE-style static transform (`\alpha`), 0..1. Composes with fade/shake;
    /// ignored while Blink drives `\alpha` itself (see ass.rs).
    #[serde(default = "default_opacity")]
    pub opacity: f32,
}

impl Default for TextStyle {
    fn default() -> Self {
        TextStyle {
            font_family: "Arial".to_string(),
            font_size: 48,
            bold: false,
            italic: false,
            primary_color: Rgba::WHITE,
            outline_color: Rgba::BLACK,
            back_color: Rgba {
                red: 0,
                green: 0,
                blue: 0,
                alpha: 150,
            },
            outline_width: 2.0,
            alignment: Alignment::BottomCenter,
            margin_v: 60,
            effects: Vec::new(),
            in_transition: Transition::default(),
            out_transition: Transition::default(),
            position: None,
            scale: default_scale(),
            rotation: 0.0,
            opacity: default_opacity(),
        }
    }
}

impl TextStyle {
    pub fn preset(id: &str) -> Option<TextStyle> {
        builtin_presets().into_iter().find(|p| p.id == id).map(|p| p.style)
    }
}

/// Partial per-cue override; `None` fields inherit from the base style.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CueStyle {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font_family: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font_size: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bold: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub italic: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub primary_color: Option<Rgba>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub outline_color: Option<Rgba>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub back_color: Option<Rgba>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub outline_width: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub alignment: Option<Alignment>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub margin_v: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub effects: Option<Vec<Effect>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub in_transition: Option<Transition>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub out_transition: Option<Transition>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub position: Option<Position>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub scale: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rotation: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub opacity: Option<f32>,
}

impl CueStyle {
    pub fn resolve(&self, base: &TextStyle) -> TextStyle {
        TextStyle {
            font_family: self.font_family.clone().unwrap_or_else(|| base.font_family.clone()),
            font_size: self.font_size.unwrap_or(base.font_size),
            bold: self.bold.unwrap_or(base.bold),
            italic: self.italic.unwrap_or(base.italic),
            primary_color: self.primary_color.unwrap_or(base.primary_color),
            outline_color: self.outline_color.unwrap_or(base.outline_color),
            back_color: self.back_color.unwrap_or(base.back_color),
            outline_width: self.outline_width.unwrap_or(base.outline_width),
            alignment: self.alignment.unwrap_or(base.alignment),
            margin_v: self.margin_v.unwrap_or(base.margin_v),
            effects: self.effects.clone().unwrap_or_else(|| base.effects.clone()),
            in_transition: self.in_transition.unwrap_or(base.in_transition),
            out_transition: self.out_transition.unwrap_or(base.out_transition),
            position: self.position.or(base.position),
            scale: self.scale.unwrap_or(base.scale),
            rotation: self.rotation.unwrap_or(base.rotation),
            opacity: self.opacity.unwrap_or(base.opacity),
        }
    }

    pub fn is_empty(&self) -> bool {
        *self == CueStyle::default()
    }
}

pub struct StylePreset {
    pub id: &'static str,
    pub name: &'static str,
    pub style: TextStyle,
}

pub fn builtin_presets() -> Vec<StylePreset> {
    vec![
        StylePreset {
            id: "default",
            name: "Clean White",
            style: TextStyle::default(),
        },
        StylePreset {
            id: "bold-yellow",
            name: "Bold Yellow",
            style: TextStyle {
                font_size: 56,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 210,
                    blue: 0,
                    alpha: 255,
                },
                outline_width: 3.0,
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "tiktok",
            name: "TikTok Pop",
            style: TextStyle {
                font_family: "Impact".to_string(),
                font_size: 54,
                bold: true,
                primary_color: Rgba::WHITE,
                outline_color: Rgba {
                    red: 0,
                    green: 0,
                    blue: 0,
                    alpha: 255,
                },
                outline_width: 4.0,
                margin_v: 140,
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "soft-glow",
            name: "Soft Glow",
            style: TextStyle {
                outline_width: 0.0,
                back_color: Rgba {
                    red: 80,
                    green: 160,
                    blue: 255,
                    alpha: 200,
                },
                effects: vec![Effect::Glow { strength: 1.5 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "shake",
            name: "Shake",
            style: TextStyle {
                font_size: 56,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 82,
                    blue: 82,
                    alpha: 255,
                },
                outline_width: 3.0,
                effects: vec![Effect::Shake { intensity: 1.2 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "laugh",
            name: "Laugh",
            style: TextStyle {
                font_size: 56,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 210,
                    blue: 0,
                    alpha: 255,
                },
                outline_color: Rgba {
                    red: 255,
                    green: 140,
                    blue: 0,
                    alpha: 255,
                },
                outline_width: 3.0,
                effects: vec![Effect::Pop],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "angry",
            name: "Angry",
            style: TextStyle {
                font_size: 58,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 51,
                    blue: 51,
                    alpha: 255,
                },
                outline_width: 5.0,
                effects: vec![Effect::Shake { intensity: 1.6 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "pop",
            name: "Pop",
            style: TextStyle {
                font_size: 56,
                bold: true,
                outline_width: 3.0,
                effects: vec![Effect::Pop],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "glow",
            name: "Glow",
            style: TextStyle {
                font_size: 52,
                bold: true,
                primary_color: Rgba {
                    red: 0,
                    green: 229,
                    blue: 255,
                    alpha: 255,
                },
                outline_width: 2.0,
                effects: vec![Effect::Glow { strength: 1.8 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "karaoke",
            name: "Karaoke",
            style: TextStyle {
                font_size: 52,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 210,
                    blue: 0,
                    alpha: 255,
                },
                outline_width: 3.0,
                effects: vec![Effect::Karaoke],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "blink",
            name: "Blink",
            style: TextStyle {
                font_size: 52,
                bold: true,
                outline_width: 3.0,
                effects: vec![Effect::Blink],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "fade",
            name: "Fade",
            style: TextStyle {
                effects: vec![Effect::FadeIn { ms: 300 }, Effect::FadeOut { ms: 300 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "mrbeast",
            name: "MrBeast",
            style: TextStyle {
                font_family: "Impact".to_string(),
                font_size: 60,
                bold: true,
                primary_color: Rgba::WHITE,
                outline_color: Rgba::BLACK,
                outline_width: 5.0,
                effects: vec![Effect::WordBounce, Effect::FadeIn { ms: 100 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "karaoke-pop",
            name: "Karaoke Pop",
            style: TextStyle {
                font_size: 54,
                bold: true,
                primary_color: Rgba {
                    red: 255,
                    green: 210,
                    blue: 0,
                    alpha: 255,
                },
                outline_width: 3.0,
                effects: vec![Effect::Karaoke, Effect::FadeIn { ms: 150 }],
                ..TextStyle::default()
            },
        },
        StylePreset {
            id: "neon-glow",
            name: "Neon Glow",
            style: TextStyle {
                font_size: 54,
                bold: true,
                primary_color: Rgba {
                    red: 110,
                    green: 168,
                    blue: 255,
                    alpha: 255,
                },
                outline_width: 1.0,
                effects: vec![Effect::WordGlow, Effect::FadeIn { ms: 200 }],
                ..TextStyle::default()
            },
        },
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hex_parsing_covers_css_forms() {
        assert_eq!(Rgba::from_hex("#fff"), Some(Rgba::WHITE));
        assert_eq!(Rgba::from_hex("#ffffffff"), Some(Rgba::WHITE));
        assert_eq!(
            Rgba::from_hex("#ff000080"),
            Some(Rgba {
                red: 255,
                green: 0,
                blue: 0,
                alpha: 128
            }),
        );
        assert_eq!(
            Rgba::from_hex("#f00a"),
            Some(Rgba {
                red: 255,
                green: 0,
                blue: 0,
                alpha: 170
            }),
        );
        assert_eq!(Rgba::from_hex("fff"), None);
        assert_eq!(Rgba::from_hex("#gg0000"), None);
        assert_eq!(Rgba::from_hex("#12345"), None);
    }

    #[test]
    fn hex_roundtrip() {
        let color = Rgba {
            red: 18,
            green: 200,
            blue: 90,
            alpha: 255,
        };

        assert_eq!(color.to_hex(), "#12c85aff");
        assert_eq!(Rgba::from_hex(&color.to_hex()), Some(color));
    }

    #[test]
    fn ass_color_is_bgr_with_inverted_alpha() {
        assert_eq!(Rgba::WHITE.ass_color(), "&H00FFFFFF");
        assert_eq!(
            Rgba {
                red: 255,
                green: 0,
                blue: 0,
                alpha: 128
            }
            .ass_color(),
            "&H7F0000FF",
        );
        assert_eq!(
            Rgba {
                red: 1,
                green: 2,
                blue: 3,
                alpha: 255
            }
            .ass_color(),
            "&H00030201",
        );
    }

    #[test]
    fn alignment_maps_to_numpad_values() {
        assert_eq!(Alignment::BottomCenter.ass_value(), 2);
        assert_eq!(Alignment::TopLeft.ass_value(), 7);
        assert_eq!(Alignment::MiddleRight.ass_value(), 6);
        assert_eq!(Alignment::default(), Alignment::BottomCenter);
    }

    #[test]
    fn cue_style_overlays_only_set_fields() {
        let base = TextStyle {
            font_size: 48,
            primary_color: Rgba::WHITE,
            ..TextStyle::default()
        };
        let override_style = CueStyle {
            font_size: Some(64),
            primary_color: Some(Rgba {
                red: 255,
                green: 0,
                blue: 0,
                alpha: 255,
            }),
            ..CueStyle::default()
        };

        let resolved = override_style.resolve(&base);

        assert_eq!(resolved.font_size, 64);
        assert_eq!(resolved.primary_color.red, 255);
        assert_eq!(resolved.font_family, base.font_family);
        assert_eq!(resolved.margin_v, base.margin_v);
        assert!(CueStyle::default().is_empty());
        assert!(!override_style.is_empty());
    }

    #[test]
    fn effects_serialization_uses_type_tag() {
        let json = serde_json::to_string(&Effect::FadeIn { ms: 200 }).unwrap();
        assert_eq!(json, r#"{"type":"fadeIn","ms":200}"#);
        assert_eq!(
            serde_json::from_str::<Effect>(r#"{"type":"glow","strength":1.5}"#).unwrap(),
            Effect::Glow { strength: 1.5 },
        );
    }

    #[test]
    fn motion_effects_serialize_with_type_tag() {
        assert_eq!(
            serde_json::to_string(&Effect::Shake { intensity: 1.5 }).unwrap(),
            r#"{"type":"shake","intensity":1.5}"#,
        );
        assert_eq!(serde_json::to_string(&Effect::Pop).unwrap(), r#"{"type":"pop"}"#);
        assert_eq!(
            serde_json::from_str::<Effect>(r#"{"type":"wobble"}"#).unwrap(),
            Effect::Wobble
        );
        assert_eq!(
            serde_json::from_str::<Effect>(r#"{"type":"karaoke"}"#).unwrap(),
            Effect::Karaoke
        );
        assert_eq!(
            serde_json::from_str::<Effect>(r#"{"type":"blink"}"#).unwrap(),
            Effect::Blink
        );
        assert_eq!(
            serde_json::to_string(&Effect::WordBounce).unwrap(),
            r#"{"type":"wordBounce"}"#
        );
        assert_eq!(
            serde_json::to_string(&Effect::WordGlow).unwrap(),
            r#"{"type":"wordGlow"}"#
        );
    }

    #[test]
    fn transitions_serialize_and_default_without_breaking_old_documents() {
        let fade = Transition {
            kind: TransitionKind::Fade,
            duration_frames: 5,
        };
        assert_eq!(
            serde_json::to_string(&fade).unwrap(),
            r#"{"kind":"fade","durationFrames":5}"#
        );
        assert_eq!(
            serde_json::from_str::<Transition>(r#"{"kind":"slideUp","durationFrames":6}"#).unwrap(),
            Transition {
                kind: TransitionKind::SlideUp,
                duration_frames: 6,
            },
        );

        // Old documents carry no transition fields: serde defaults keep them
        // rendering exactly as before (kind none).
        let old_cue: CueStyle = serde_json::from_str(r#"{"fontSize":64}"#).unwrap();
        assert_eq!(old_cue.in_transition, None);
        assert_eq!(old_cue.out_transition, None);
        let old_base: TextStyle = serde_json::from_str(
            r#"{"fontFamily":"Arial","fontSize":48,"bold":false,"italic":false,"primaryColor":{"red":255,"green":255,"blue":255,"alpha":255},"outlineColor":{"red":0,"green":0,"blue":0,"alpha":255},"backColor":{"red":0,"green":0,"blue":0,"alpha":150},"outlineWidth":2.0,"alignment":"BottomCenter","marginV":60,"effects":[]}"#,
        )
        .unwrap();
        assert_eq!(old_base.in_transition, Transition::default());
        assert_eq!(old_base.in_transition.kind, TransitionKind::None);
        assert_eq!(old_base.in_transition.duration_frames, DEFAULT_TRANSITION_FRAMES);

        // A cue override replaces the base transition; unset inherits it.
        let base = TextStyle {
            in_transition: fade,
            ..TextStyle::default()
        };
        assert_eq!(CueStyle::default().resolve(&base).in_transition, fade);
        let override_style = CueStyle {
            in_transition: Some(Transition::default()),
            ..CueStyle::default()
        };
        assert_eq!(override_style.resolve(&base).in_transition.kind, TransitionKind::None);
    }

    #[test]
    fn position_cascades_like_every_other_optional_field() {
        let base = TextStyle::default();
        assert_eq!(CueStyle::default().resolve(&base).position, None);

        let with_base_position = TextStyle {
            position: Some(Position { x: 0.5, y: 0.5 }),
            ..TextStyle::default()
        };
        assert_eq!(
            CueStyle::default().resolve(&with_base_position).position,
            Some(Position { x: 0.5, y: 0.5 }),
        );

        let override_style = CueStyle {
            position: Some(Position { x: 0.2, y: 0.8 }),
            ..CueStyle::default()
        };
        assert_eq!(
            override_style.resolve(&with_base_position).position,
            Some(Position { x: 0.2, y: 0.8 }),
        );
    }

    #[test]
    fn position_is_absent_and_backward_compatible_in_old_documents() {
        let old_cue: CueStyle = serde_json::from_str(r#"{"fontSize":64}"#).unwrap();
        assert_eq!(old_cue.position, None);

        let old_base: TextStyle = serde_json::from_str(
            r#"{"fontFamily":"Arial","fontSize":48,"bold":false,"italic":false,"primaryColor":{"red":255,"green":255,"blue":255,"alpha":255},"outlineColor":{"red":0,"green":0,"blue":0,"alpha":255},"backColor":{"red":0,"green":0,"blue":0,"alpha":150},"outlineWidth":2.0,"alignment":"BottomCenter","marginV":60,"effects":[]}"#,
        )
        .unwrap();
        assert_eq!(old_base.position, None);

        let with_position = CueStyle {
            position: Some(Position { x: 0.25, y: 0.75 }),
            ..CueStyle::default()
        };
        let json = serde_json::to_string(&with_position).unwrap();
        assert_eq!(json, r#"{"position":{"x":0.25,"y":0.75}}"#);
        assert_eq!(serde_json::from_str::<CueStyle>(&json).unwrap(), with_position);
    }

    #[test]
    fn scale_rotation_opacity_default_and_cascade() {
        let old_base: TextStyle = serde_json::from_str(
            r#"{"fontFamily":"Arial","fontSize":48,"bold":false,"italic":false,"primaryColor":{"red":255,"green":255,"blue":255,"alpha":255},"outlineColor":{"red":0,"green":0,"blue":0,"alpha":255},"backColor":{"red":0,"green":0,"blue":0,"alpha":150},"outlineWidth":2.0,"alignment":"BottomCenter","marginV":60,"effects":[]}"#,
        )
        .unwrap();
        assert_eq!(old_base.scale, 1.0);
        assert_eq!(old_base.rotation, 0.0);
        assert_eq!(old_base.opacity, 1.0);

        let old_cue: CueStyle = serde_json::from_str(r#"{"fontSize":64}"#).unwrap();
        assert_eq!(old_cue.scale, None);
        assert_eq!(old_cue.rotation, None);
        assert_eq!(old_cue.opacity, None);

        let base = TextStyle {
            scale: 1.5,
            rotation: 10.0,
            opacity: 0.8,
            ..TextStyle::default()
        };
        assert_eq!(CueStyle::default().resolve(&base).scale, 1.5);
        let override_style = CueStyle {
            scale: Some(0.5),
            ..CueStyle::default()
        };
        let resolved = override_style.resolve(&base);
        assert_eq!(resolved.scale, 0.5);
        assert_eq!(resolved.rotation, 10.0, "unset fields keep inheriting from base");
        assert_eq!(resolved.opacity, 0.8);
    }

    #[test]
    fn presets_resolve_into_valid_styles() {
        let presets = builtin_presets();

        assert_eq!(presets.len(), 15);
        assert_eq!(presets[0].id, "default");
        assert!(TextStyle::preset("tiktok").unwrap().bold);
        assert!(
            TextStyle::preset("mrbeast")
                .unwrap()
                .effects
                .contains(&Effect::WordBounce)
        );
        assert!(
            TextStyle::preset("neon-glow")
                .unwrap()
                .effects
                .contains(&Effect::WordGlow)
        );
        assert!(TextStyle::preset("missing").is_none());

        for preset in &presets {
            assert!(preset.style.font_size > 0);
            assert!(preset.style.margin_v < 1080);
            let motion = preset
                .style
                .effects
                .iter()
                .filter(|e| {
                    matches!(
                        e,
                        Effect::Shake { .. }
                            | Effect::Pop
                            | Effect::Wobble
                            | Effect::Karaoke
                            | Effect::Blink
                            | Effect::WordBounce
                            | Effect::WordGlow
                    )
                })
                .count();
            assert!(motion <= 1, "preset {} must keep the one-motion rule", preset.id);
        }
    }
}
