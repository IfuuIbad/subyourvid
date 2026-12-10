import { describe, expect, it } from 'vitest';

import {
    SLIDE_OFFSET_PX,
    ZOOM_POP_PEAK_SCALE,
    effectiveKind,
    progress,
    slideOffsetY,
    transitionAt,
    typewriterHideFrame,
    typewriterRevealFrame,
    typewriterWords,
    wipeBand,
    zoomScale,
} from './transitions';
import type { Transition } from './style';

const none: Transition = { kind: 'none', durationFrames: 5 };

function tr(kind: Transition['kind'], durationFrames = 5): Transition {
    return { kind, durationFrames };
}

describe('slide parity (Rust slide_offset)', () => {
    it('slide-up entrance decelerates from +40px, matching the \\pos chain', () => {
        // Golden (Rust slide_up_in_rises_from_forty_pixels_with_ease_out):
        // offsets 40 / 25.6 / 14.4 / 6.4 / 1.6 at frames 0-4 of a 5-frame window.
        const offsets = [0, 1, 2, 3, 4].map((frame) => slideOffsetY('slideUp', true, progress(5, frame)));
        [40, 25.6, 14.4, 6.4, 1.6].forEach((expected, index) => {
            expect(offsets[index], `frame ${index}`).toBeCloseTo(expected, 5);
        });
        expect(SLIDE_OFFSET_PX).toBe(40);
    });

    it('slide-down exit accelerates to +40px (Rust slide_down_out golden)', () => {
        // Out progress 0.2/0.4/0.6/0.8 -> 1.6 / 6.4 / 14.4 / 25.6 px downward.
        const offsets = [0.2, 0.4, 0.6, 0.8].map((p) => slideOffsetY('slideDown', false, p));
        [1.6, 6.4, 14.4, 25.6].forEach((expected, index) => {
            expect(offsets[index], `step ${index}`).toBeCloseTo(expected, 5);
        });
    });

    it('slide-up exit mirrors downward: -40 * easeIn', () => {
        expect(slideOffsetY('slideUp', false, 0)).toBe(-0);
        expect(slideOffsetY('slideUp', false, 1)).toBe(-40);
    });
});

describe('wipe parity (Rust \\clip rect sweep)', () => {
    it('wipe-left in opens [0, p] of the canvas width', () => {
        expect(wipeBand('wipeLeft', 'none', 0, 0)).toEqual({ x1: 0, x2: 0 });
        expect(wipeBand('wipeLeft', 'none', 0.2, 0)).toEqual({ x1: 0, x2: 0.2 });
    });

    it('wipe-left out closes [p, 1]; two wipe sides intersect into one band', () => {
        expect(wipeBand('none', 'wipeLeft', 1, 0.5)).toEqual({ x1: 0.5, x2: 1 });
        expect(wipeBand('wipeLeft', 'wipeLeft', 0.8, 0.3)).toEqual({ x1: 0.3, x2: 0.8 });
        expect(wipeBand('none', 'none', 0, 0)).toBeNull();
    });
});

describe('zoom parity (Rust zoom_scale / zoom_pop golden)', () => {
    it('scales 130 -> 100 in and 100 -> 130 out, additive across both sides', () => {
        expect(ZOOM_POP_PEAK_SCALE).toBe(1.3);
        expect(zoomScale('zoomPop', 'none', 0, 0)).toBe(130);
        expect(zoomScale('zoomPop', 'none', 1, 0)).toBe(100);
        expect(zoomScale('none', 'zoomPop', 0, 1)).toBe(130);
        expect(zoomScale('zoomPop', 'none', 0.5, 0)).toBeCloseTo(115, 5);
        // Overlapping windows add their offsets (entrance + exit at 20% each).
        expect(zoomScale('zoomPop', 'zoomPop', 0.2, 0.2)).toBeCloseTo(130, 5);
        expect(zoomScale('none', 'none', 0.5, 0.5)).toBe(100);
    });
});

describe('typewriter parity (Rust typewriter_reveal_frame / hide_frame)', () => {
    it('reveals words at ceil(i*window/count) frames in (0/2/4 for 3 words over 5)', () => {
        expect([0, 1, 2].map((i) => typewriterRevealFrame(i, 3, 5))).toEqual([0, 2, 4]);
    });

    it('erases last-word-first at ceil((count-i)*window/count) (2/4/5 into the exit)', () => {
        expect([2, 1, 0].map((i) => typewriterHideFrame(i, 3, 5))).toEqual([2, 4, 5]);
    });

    it('word visibility mirrors the ASS \\alpha syllables frame by frame', () => {
        const text = 'halo dunia satu';
        expect(typewriterWords(text, 0, 60, 'typewriter', 5, 'none', 5)).toEqual([true, false, false]);
        expect(typewriterWords(text, 2, 60, 'typewriter', 5, 'none', 5)).toEqual([true, true, false]);
        expect(typewriterWords(text, 4, 60, 'typewriter', 5, 'none', 5)).toEqual([true, true, true]);
        // Exit window covers frames 55-60: erase at 57 and 59 (backspace order).
        expect(typewriterWords(text, 55, 60, 'none', 5, 'typewriter', 5)).toEqual([true, true, true]);
        expect(typewriterWords(text, 57, 60, 'none', 5, 'typewriter', 5)).toEqual([true, true, false]);
        expect(typewriterWords(text, 59, 60, 'none', 5, 'typewriter', 5)).toEqual([true, false, false]);
    });
});

describe('fallback parity (Rust CueTransitions::resolve)', () => {
    it('typewriter falls back to fade with the karaoke effect or without words', () => {
        expect(effectiveKind('typewriter', true, 3)).toBe('fade');
        expect(effectiveKind('typewriter', false, 0)).toBe('fade');
        expect(effectiveKind('typewriter', false, 3)).toBe('typewriter');
    });

    it('two animated windows never overlap: the exit trims to the cue remainder', () => {
        // 8-frame cue, 5+5 frames: the out window shrinks to 3 frames (5..8).
        const state = transitionAt(tr('slideUp'), tr('typewriter'), 6, 8, [], 'a b c');
        expect(state.hiddenWords).toEqual([true, true, false]);
    });
});

describe('transitionAt integrates the per-kind curves', () => {
    it('slide-up in offsets +40px at the cue start and 0 at the window end', () => {
        const at = (frame: number) => transitionAt(tr('slideUp'), none, frame, 60, [], 'halo dunia');
        expect(at(0).dy).toBeCloseTo(40, 5);
        expect(at(5).dy).toBeCloseTo(0, 5);
        expect(at(0).scale).toBe(1);
        expect(at(0).clip).toBeNull();
        expect(at(0).hiddenWords).toBeNull();
    });

    it('zoom-pop in multiplies the draw scale down from 1.3', () => {
        const state = transitionAt(tr('zoomPop'), none, 0, 60, [], 'halo dunia');
        expect(state.scale).toBeCloseTo(1.3, 5);
        expect(transitionAt(tr('zoomPop'), none, 5, 60, [], 'halo dunia').scale).toBe(1);
    });

    it('typewriter reports per-word visibility in text order', () => {
        const state = transitionAt(tr('typewriter'), none, 0, 60, [], 'halo dunia satu');
        expect(state.hiddenWords).toEqual([true, false, false]);
    });
});
