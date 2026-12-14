// TS mirror of the ASS effect engine (src/support/subtitle/ass.rs). Constants,
// frame-quantized timing, and parameter math match the Rust emission exactly so
// the canvas preview tracks the libass burn-in (see docs/effects.md).

import type { Effect } from './style';
import { toFrame, toSeconds, type Fps } from './time';

export const SHAKE_HALF_CYCLE_FRAMES = 3;
export const SHAKE_BASE_AMPLITUDE_PX = 2;
export const SHAKE_MAX_AMPLITUDE_PX = 4;
export const POP_RISE_FRAMES = 2;
export const POP_TOTAL_FRAMES = 5;
export const POP_PEAK_SCALE = 1.18;
export const WOBBLE_HALF_CYCLE_FRAMES = 5;
export const WOBBLE_ANGLE_DEG = 4;
export const BLINK_HALF_PERIOD_FRAMES = 15;
export const WORD_BOUNCE_RISE_MS = 90;
export const WORD_BOUNCE_SETTLE_MS = 180;
export const WORD_BOUNCE_START_SCALE = 0.6;
export const WORD_BOUNCE_PEAK_SCALE = 1.08;
export const WORD_GLOW_RISE_MS = 80;
export const WORD_GLOW_FALL_MS = 220;
export const WORD_GLOW_PEAK_BLUR = 3;

/** Mirrors Rust frame_ms: whole-frame span to rounded milliseconds. */
export function frameMs(fps: Fps, frames: number): number {
    return Math.round(toSeconds(fps, frames) * 1000);
}

/** First animated effect wins: one per cue, like the Rust renderer. */
export function motionEffect(effects: Effect[]): Effect | undefined {
    return effects.find(
        (effect) =>
            effect.type === 'shake' ||
            effect.type === 'pop' ||
            effect.type === 'wobble' ||
            effect.type === 'karaoke' ||
            effect.type === 'blink' ||
            effect.type === 'wordBounce' ||
            effect.type === 'wordGlow',
    );
}

export interface EffectTransform {
    /** Shake offset in 1080-reference px (scale by height / 1080 at draw time). */
    dx: number;
    dy: number;
    /** Pop scale multiplier (1 = unchanged). */
    scale: number;
    /** Wobble rotation in degrees. */
    rotation: number;
    /** Blink visibility multiplier (0 or 1). */
    alpha: number;
}

/**
 * Motion transform at `elapsedMs` into a `cueMs`-long cue. Mirrors the ASS tag
 * timelines: shake chained `\pos` segments, pop `\t(\fscx\fscy)`, wobble
 * `\t(\frz)`, blink `\t(\alpha)` jumps.
 */
export function transformAt(effects: Effect[], elapsedMs: number, cueMs: number, fps: Fps): EffectTransform {
    const transform: EffectTransform = { dx: 0, dy: 0, scale: 1, rotation: 0, alpha: 1 };
    const motion = motionEffect(effects);
    if (!motion) return transform;

    const cueFrames = toFrame(fps, cueMs / 1000);
    const elapsedFrames = (elapsedMs * (fps.numerator / fps.denominator)) / 1000;

    switch (motion.type) {
        case 'shake': {
            const amplitude = Math.min(Math.max(SHAKE_BASE_AMPLITUDE_PX * motion.intensity, 0), SHAKE_MAX_AMPLITUDE_PX);
            const index = Math.floor(elapsedFrames / SHAKE_HALF_CYCLE_FRAMES);
            const sign = index % 2 === 0 ? 1 : -1;
            transform.dx = sign * amplitude;
            transform.dy = -sign * amplitude;
            break;
        }
        case 'pop': {
            const riseMs = frameMs(fps, Math.min(POP_RISE_FRAMES, cueFrames));
            const totalMs = frameMs(fps, Math.min(POP_TOTAL_FRAMES, cueFrames));
            const peak = 1 + (POP_PEAK_SCALE - 1);
            if (elapsedMs < riseMs) {
                transform.scale = 1 + (peak - 1) * (elapsedMs / Math.max(riseMs, 1));
            } else if (elapsedMs < totalMs) {
                transform.scale = peak - (peak - 1) * ((elapsedMs - riseMs) / Math.max(totalMs - riseMs, 1));
            }
            break;
        }
        case 'wobble': {
            const index = Math.floor(elapsedFrames / WOBBLE_HALF_CYCLE_FRAMES);
            const target = index % 2 === 0 ? WOBBLE_ANGLE_DEG : -WOBBLE_ANGLE_DEG;
            const previous = index === 0 ? 0 : index % 2 === 0 ? -WOBBLE_ANGLE_DEG : WOBBLE_ANGLE_DEG;
            const t0 = frameMs(fps, index * WOBBLE_HALF_CYCLE_FRAMES);
            const t1 = frameMs(fps, Math.min((index + 1) * WOBBLE_HALF_CYCLE_FRAMES, cueFrames));
            const progress = (elapsedMs - t0) / Math.max(t1 - t0, 1);
            transform.rotation = previous + (target - previous) * Math.min(Math.max(progress, 0), 1);
            break;
        }
        case 'blink': {
            const period = Math.floor(elapsedFrames / BLINK_HALF_PERIOD_FRAMES);
            transform.alpha = period % 2 === 0 ? 1 : 0;
            break;
        }
        case 'karaoke':
        case 'wordBounce':
        case 'wordGlow':
            // Per-word state (scale/blur, not a whole-cue transform) comes from
            // karaokeWords/wordBounceWords/wordGlowWords instead.
            break;
    }

    return transform;
}

export interface KaraokeWord {
    word: string;
    /** Sweep fill fraction 0..1, matching the ASS `\kf` wipe position. */
    filled: number;
}

/**
 * Word-by-word karaoke sweep state, one list per text line. Mirrors Rust
 * `karaoke_text`: char-weighted `\kf` durations over the cue in centiseconds.
 */
export function karaokeWords(text: string, elapsedMs: number, cueMs: number): KaraokeWord[][] {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const words = lines.flatMap((line) => line.split(/\s+/).filter(Boolean));
    const boundaries = karaokeBoundaries(words, Math.round(cueMs / 10));

    let index = 0;
    const elapsedCs = elapsedMs / 10;
    return lines.map((line) =>
        line
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => {
                const start = index === 0 ? 0 : boundaries[index - 1];
                const end = boundaries[index];
                index += 1;
                const filled = Math.min(Math.max((elapsedCs - start) / Math.max(end - start, 1), 0), 1);
                return { word, filled };
            }),
    );
}

export interface WordBounceWord {
    word: string;
    /** Scale multiplier (1 = unchanged), times the cue's own static `scale`. */
    scale: number;
}

/**
 * Per-word pop-in state at `elapsedMs`: scale ramps `start -> peak -> rest`
 * on the same char-weighted boundaries as karaoke, in milliseconds. Mirrors
 * Rust `word_bounce_text`.
 */
export function wordBounceWords(text: string, elapsedMs: number, cueMs: number, scale: number): WordBounceWord[][] {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const words = lines.flatMap((line) => line.split(/\s+/).filter(Boolean));
    const boundaries = karaokeBoundaries(words, cueMs);

    let index = 0;
    return lines.map((line) =>
        line
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => {
                const start = index === 0 ? 0 : boundaries[index - 1];
                index += 1;
                const settle = Math.min(start + WORD_BOUNCE_SETTLE_MS, cueMs);
                const rise = Math.min(start + WORD_BOUNCE_RISE_MS, settle);
                let factor = scale;
                if (elapsedMs >= start) {
                    if (elapsedMs < rise) {
                        const p = (elapsedMs - start) / Math.max(rise - start, 1);
                        factor =
                            scale * (WORD_BOUNCE_START_SCALE + (WORD_BOUNCE_PEAK_SCALE - WORD_BOUNCE_START_SCALE) * p);
                    } else if (elapsedMs < settle) {
                        const p = (elapsedMs - rise) / Math.max(settle - rise, 1);
                        factor = scale * (WORD_BOUNCE_PEAK_SCALE - (WORD_BOUNCE_PEAK_SCALE - 1) * p);
                    } else {
                        factor = scale;
                    }
                } else {
                    factor = scale * WORD_BOUNCE_START_SCALE;
                }
                return { word, scale: factor };
            }),
    );
}

export interface WordGlowWord {
    word: string;
    /** Blur radius (px-ish, matches `\blur`), 0 at rest. */
    blur: number;
}

/**
 * Per-word glow-pulse state at `elapsedMs`: blur ramps `0 -> peak -> 0` on the
 * same char-weighted boundaries as karaoke. Mirrors Rust `word_glow_text`.
 */
export function wordGlowWords(text: string, elapsedMs: number, cueMs: number): WordGlowWord[][] {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const words = lines.flatMap((line) => line.split(/\s+/).filter(Boolean));
    const boundaries = karaokeBoundaries(words, cueMs);

    let index = 0;
    return lines.map((line) =>
        line
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => {
                const start = index === 0 ? 0 : boundaries[index - 1];
                index += 1;
                const crest = Math.min(start + WORD_GLOW_RISE_MS, cueMs);
                const fall = Math.min(start + WORD_GLOW_FALL_MS, cueMs);
                let blur = 0;
                if (elapsedMs >= start && elapsedMs < crest) {
                    blur = (WORD_GLOW_PEAK_BLUR * (elapsedMs - start)) / Math.max(crest - start, 1);
                } else if (elapsedMs >= crest && elapsedMs < fall) {
                    blur = WORD_GLOW_PEAK_BLUR * (1 - (elapsedMs - crest) / Math.max(fall - crest, 1));
                }
                return { word, blur };
            }),
    );
}

/** Mirrors Rust karaoke_boundaries: cumulative char weights, floor, last = total. */
export function karaokeBoundaries(words: string[], totalCs: number): number[] {
    // Rust counts chars (Unicode scalars), so count code points here.
    const weight = (word: string) => Math.max(Array.from(word).length, 1);
    const totalWeight = words.reduce((sum, word) => sum + weight(word), 0);
    const boundaries: number[] = [];
    let cumulative = 0;

    words.forEach((word, index) => {
        cumulative += weight(word);
        boundaries.push(
            index + 1 === words.length ? totalCs : Math.floor((cumulative * totalCs) / Math.max(totalWeight, 1)),
        );
    });

    return boundaries;
}
