import { describe, expect, it } from 'vitest';

import {
    BLINK_HALF_PERIOD_FRAMES,
    POP_PEAK_SCALE,
    SHAKE_HALF_CYCLE_FRAMES,
    karaokeBoundaries,
    karaokeWords,
    motionEffect,
    transformAt,
    type EffectTransform,
} from './effects';
import type { Effect } from './style';
import { integerFps, makeFps } from './time';

const fps30 = integerFps(30)!;
const fpsNtsc = makeFps(30000, 1001)!;

function transform(effect: Effect, elapsedMs: number, cueMs = 2000, fps = fps30): EffectTransform {
    return transformAt([effect], elapsedMs, cueMs, fps);
}

describe('motionEffect() mirrors the Rust one-per-cue rule', () => {
    it('picks the first animated effect and ignores fade/glow', () => {
        const effects: Effect[] = [{ type: 'fadeIn', ms: 200 }, { type: 'blink' }, { type: 'pop' }];
        expect(motionEffect(effects)).toEqual({ type: 'blink' });
        expect(motionEffect([{ type: 'glow', strength: 1 }])).toBeUndefined();
    });
});

describe('shake parity (Rust shake_splits_into_chained_pos_segments)', () => {
    it('jitters ±2px per 3-frame half-cycle, diagonal offsets', () => {
        const effect: Effect = { type: 'shake', intensity: 1 };
        expect(transform(effect, 0)).toMatchObject({ dx: 2, dy: -2 });
        // 3 frames at 30fps = 100ms per segment, matching the chained \pos lines.
        expect(transform(effect, 99)).toMatchObject({ dx: 2, dy: -2 });
        expect(transform(effect, 100)).toMatchObject({ dx: -2, dy: 2 });
        expect(transform(effect, 200)).toMatchObject({ dx: 2, dy: -2 });
        expect(SHAKE_HALF_CYCLE_FRAMES).toBe(3);
    });

    it('scales amplitude with intensity and clamps at ±4px', () => {
        expect(transform({ type: 'shake', intensity: 2 }, 0)).toMatchObject({ dx: 4, dy: -4 });
        expect(transform({ type: 'shake', intensity: 9 }, 0)).toMatchObject({ dx: 4, dy: -4 });
    });
});

describe('pop parity (Rust pop_pulse_scales_over_five_frames)', () => {
    it('pulses 1 -> 1.18 -> 1 over 2+3 NTSC frames (67ms + 167ms)', () => {
        const effect: Effect = { type: 'pop' };
        expect(transform(effect, 0, 2000, fpsNtsc).scale).toBe(1);
        expect(transform(effect, 33.5, 2000, fpsNtsc).scale).toBeCloseTo(1 + (POP_PEAK_SCALE - 1) / 2, 5);
        expect(transform(effect, 67, 2000, fpsNtsc).scale).toBeCloseTo(POP_PEAK_SCALE, 5);
        expect(transform(effect, 117, 2000, fpsNtsc).scale).toBeCloseTo(1.09, 5);
        expect(transform(effect, 167, 2000, fpsNtsc).scale).toBeCloseTo(1, 5);
    });
});

describe('wobble parity (Rust wobble_oscillates_frz_every_five_frames)', () => {
    it('oscillates ±4deg on 5-frame ramps, clamped to the cue end', () => {
        const effect: Effect = { type: 'wobble' };
        expect(transform(effect, 0, 400).rotation).toBe(0);
        expect(transform(effect, 83.5, 400).rotation).toBeCloseTo(2, 5);
        expect(transform(effect, 167, 400).rotation).toBeCloseTo(4, 5);
        expect(transform(effect, 250, 400).rotation).toBeCloseTo(0, 5);
        expect(transform(effect, 333, 400).rotation).toBeCloseTo(-4, 5);
        // Last ramp 333->400ms returns toward +4 and completes at the cue end.
        expect(transform(effect, 400, 400).rotation).toBeCloseTo(4, 5);
    });
});

describe('blink parity (Rust blink_toggles_alpha_every_fifteen_frames)', () => {
    it('starts visible and jumps alpha every 15 frames (500ms at 30fps)', () => {
        const effect: Effect = { type: 'blink' };
        expect(transform(effect, 499, 4000).alpha).toBe(1);
        expect(transform(effect, 500, 4000).alpha).toBe(0);
        expect(transform(effect, 999, 4000).alpha).toBe(0);
        expect(transform(effect, 1000, 4000).alpha).toBe(1);
        expect(BLINK_HALF_PERIOD_FRAMES).toBe(15);
    });
});

describe('karaoke parity (Rust karaoke_sweeps_words_with_weighted_kf)', () => {
    it('weights \\kf durations by chars, floor to cumulatives, last gets the rest', () => {
        // Golden: "halo dunia", 2s cue = 200cs -> \kf88 \kf112.
        expect(karaokeBoundaries(['halo', 'dunia'], 200)).toEqual([88, 200]);
        // Golden: "halo\ndua tiga", 1s cue = 100cs -> \kf36 \kf27 \kf37.
        expect(karaokeBoundaries(['halo', 'dua', 'tiga'], 100)).toEqual([36, 63, 100]);
    });

    it('sweeps word fills left to right across lines', () => {
        const [line] = karaokeWords('halo dunia', 440, 2000);
        expect(line).toEqual([
            { word: 'halo', filled: 0.5 },
            { word: 'dunia', filled: 0 },
        ]);

        const done = karaokeWords('halo dunia', 2000, 2000);
        expect(done.flat().map((entry) => entry.filled)).toEqual([1, 1]);

        const lines = karaokeWords('halo\ndua tiga', 0, 1000);
        expect(lines.map((line) => line.map((entry) => entry.word))).toEqual([['halo'], ['dua', 'tiga']]);
    });
});

describe('fade/glow effects stay tag-only (no motion transform)', () => {
    it('returns the identity transform', () => {
        expect(transformAt([{ type: 'fadeIn', ms: 200 }], 50, 2000, fps30)).toEqual({
            dx: 0,
            dy: 0,
            scale: 1,
            rotation: 0,
            alpha: 1,
        });
    });
});
