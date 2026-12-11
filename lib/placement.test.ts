import { describe, expect, it } from 'vitest';

import {
    PLACEMENTS,
    SMALL_PLACEMENT_SCALE,
    TIER_SCALE,
    placementAlignment,
    placementFontScale,
    tierFontScale,
    tierOffsetY,
} from './placement';

describe('placement math', () => {
    it('the picker offers the five stamped positions', () => {
        expect(PLACEMENTS).toEqual(['center', 'top', 'bottom', 'leftSmall', 'rightSmall']);
    });

    it('each placement maps to its ASS alignment', () => {
        expect(placementAlignment('center', 'BottomLeft')).toBe('MiddleCenter');
        expect(placementAlignment('top', 'BottomLeft')).toBe('TopCenter');
        expect(placementAlignment('bottom', 'TopLeft')).toBe('BottomCenter');
        expect(placementAlignment('leftSmall', 'BottomCenter')).toBe('MiddleLeft');
        expect(placementAlignment('rightSmall', 'BottomCenter')).toBe('MiddleRight');
    });

    it('absent placement keeps the theme alignment', () => {
        expect(placementAlignment(undefined, 'BottomCenter')).toBe('BottomCenter');
        expect(placementAlignment(undefined, 'TopRight')).toBe('TopRight');
    });

    it('side-small placements shrink the text, the rest keep theme size', () => {
        expect(placementFontScale('leftSmall')).toBe(SMALL_PLACEMENT_SCALE);
        expect(placementFontScale('rightSmall')).toBe(SMALL_PLACEMENT_SCALE);
        expect(placementFontScale('center')).toBe(1);
        expect(placementFontScale('top')).toBe(1);
        expect(placementFontScale('bottom')).toBe(1);
        expect(placementFontScale(undefined)).toBe(1);
    });

    it('tier font scale shrinks 0.85 per tier', () => {
        expect(tierFontScale(0)).toBe(1);
        expect(tierFontScale(1)).toBeCloseTo(TIER_SCALE);
        expect(tierFontScale(2)).toBeCloseTo(TIER_SCALE * TIER_SCALE);
    });

    it('tier offset stacks away from the placement', () => {
        expect(tierOffsetY('BottomCenter', 48, 0)).toBe(0);
        // bottom rows stack upward: one line height (48 * 1.2) per tier
        expect(tierOffsetY('BottomCenter', 48, 1)).toBeCloseTo(-57.6);
        expect(tierOffsetY('TopCenter', 48, 1)).toBeCloseTo(57.6);
        expect(tierOffsetY('MiddleCenter', 40, 2)).toBeCloseTo(2 * 40 * 1.2);
    });
});
