use serde::{Deserialize, Serialize};

use super::style::Position;

/// What a speaker's avatar overlay shows in the preview and the export.
/// Mirrors `lib/avatar.ts` `AvatarDisplayMode`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum AvatarDisplayMode {
    /// No overlay — text captions only (the default for every speaker).
    #[default]
    Subtitle,
    /// A small name tag, no image.
    Name,
    /// The uploaded avatar image; falls back to a name tag without one (see `effective_display_mode`).
    Avatar,
}

/// Default avatar height as a ratio of the frame height (25-30% spec; mid of range).
pub const DEFAULT_AVATAR_SIZE: f32 = 0.27;

/// Same 5% safe-area margin as the subtitle drag override (`dragPosition.ts`).
pub const AVATAR_SAFE_MARGIN: f32 = 0.05;

/// Bottom-right corner (opposite the default bottom-center caption), clamped
/// so the avatar's own edge never crosses the safe area.
pub fn default_avatar_position(size: f32) -> Position {
    let inset = AVATAR_SAFE_MARGIN + size / 2.0;
    Position {
        x: 1.0 - inset,
        y: 1.0 - inset,
    }
}

/// `Avatar` mode only renders the image when one was uploaded; otherwise it
/// falls back to a name tag rather than showing nothing.
pub fn effective_display_mode(mode: AvatarDisplayMode, has_avatar_image: bool) -> AvatarDisplayMode {
    if mode == AvatarDisplayMode::Avatar && !has_avatar_image {
        AvatarDisplayMode::Name
    } else {
        mode
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn avatar_mode_without_an_image_falls_back_to_the_name_tag() {
        assert_eq!(
            effective_display_mode(AvatarDisplayMode::Avatar, false),
            AvatarDisplayMode::Name
        );
        assert_eq!(
            effective_display_mode(AvatarDisplayMode::Avatar, true),
            AvatarDisplayMode::Avatar
        );
        assert_eq!(
            effective_display_mode(AvatarDisplayMode::Name, false),
            AvatarDisplayMode::Name
        );
        assert_eq!(
            effective_display_mode(AvatarDisplayMode::Subtitle, true),
            AvatarDisplayMode::Subtitle
        );
    }

    #[test]
    fn default_position_keeps_the_avatars_own_edge_inside_the_safe_area() {
        let position = default_avatar_position(DEFAULT_AVATAR_SIZE);

        assert!((position.x - 0.815).abs() < 1e-6);
        assert!((position.y - 0.815).abs() < 1e-6);
    }
}
