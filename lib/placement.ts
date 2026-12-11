// Placement + two-tier overlap display math. Mirrors the formulas in
// src/support/subtitle/ass.rs (`display_style`, `tier_offset_y`) — keep both
// sides in sync so the preview canvas and the burned ASS agree.

import type { Alignment, CuePlacement } from './style';

export const SMALL_PLACEMENT_SCALE = 0.6;
export const TIER_SCALE = 0.85;
export const TIER_LINE_HEIGHT = 1.2;

/** Placement picker order (the five stamped positions). */
export const PLACEMENTS: readonly CuePlacement[] = ['center', 'top', 'bottom', 'leftSmall', 'rightSmall'];

/** ASS alignment a placement maps to; absent keeps the theme's own alignment. */
export function placementAlignment(placement: CuePlacement | undefined, fallback: Alignment): Alignment {
    switch (placement) {
        case 'center':
            return 'MiddleCenter';
        case 'top':
            return 'TopCenter';
        case 'bottom':
            return 'BottomCenter';
        case 'leftSmall':
            return 'MiddleLeft';
        case 'rightSmall':
            return 'MiddleRight';
        default:
            return fallback;
    }
}

/** Side-small placements shrink the text; the others keep the theme size. */
export function placementFontScale(placement: CuePlacement | undefined): number {
    return placement === 'leftSmall' || placement === 'rightSmall' ? SMALL_PLACEMENT_SCALE : 1;
}

/** Overlap tier n renders at 0.85^n of the placement-scaled size. */
export function tierFontScale(tier: number): number {
    return TIER_SCALE ** tier;
}

/**
 * Vertical tier offset in canvas/PlayRes px: stacked tiers push away from the
 * placement (bottom rows stack upward, everything else downward), one line
 * height per tier at the placement-scaled font size.
 */
export function tierOffsetY(alignment: Alignment, fontPx: number, tier: number): number {
    if (tier <= 0) return 0;
    const direction = alignment.startsWith('Bottom') ? -1 : 1;
    return direction * tier * fontPx * TIER_LINE_HEIGHT;
}
