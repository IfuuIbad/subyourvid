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

/// Per-cue visual effects. Serialized as `{"type": "fadeIn", "ms": 200}`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum Effect {
    FadeIn { ms: u16 },
    FadeOut { ms: u16 },
    Glow { strength: f32 },
}

impl Effect {
    /// ASS inline tag for this effect, or `None` when it needs no tag.
    pub fn ass_tag(&self) -> Option<String> {
        match self {
            Effect::FadeIn { ms } => Some(format!("\\fad({},0)", ms)),
            Effect::FadeOut { ms } => Some(format!("\\fad(0,{})", ms)),
            Effect::Glow { strength } => Some(format!("\\blur{}", trim_float(*strength))),
        }
    }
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
    ]
}

fn trim_float(value: f32) -> String {
    let formatted = format!("{:.2}", value);

    formatted.trim_end_matches('0').trim_end_matches('.').to_string()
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
    fn effect_tags_match_ass_syntax() {
        assert_eq!(Effect::FadeIn { ms: 200 }.ass_tag().as_deref(), Some("\\fad(200,0)"));
        assert_eq!(Effect::FadeOut { ms: 350 }.ass_tag().as_deref(), Some("\\fad(0,350)"));
        assert_eq!(Effect::Glow { strength: 1.5 }.ass_tag().as_deref(), Some("\\blur1.5"));
        assert_eq!(Effect::Glow { strength: 2.0 }.ass_tag().as_deref(), Some("\\blur2"));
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
    fn presets_resolve_into_valid_styles() {
        let presets = builtin_presets();

        assert_eq!(presets.len(), 4);
        assert_eq!(presets[0].id, "default");
        assert!(TextStyle::preset("tiktok").unwrap().bold);
        assert!(TextStyle::preset("missing").is_none());

        for preset in &presets {
            assert!(preset.style.font_size > 0);
            assert!(preset.style.margin_v < 1080);
        }
    }
}
