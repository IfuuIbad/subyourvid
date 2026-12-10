// TS mirror of the cue transition engine (src/support/subtitle/ass.rs).
// Constants, easing curves, and frame-quantized reveal/hide math match the
// Rust emission exactly so the canvas preview tracks the libass burn-in
// (see docs/effects.md).

import type { Effect, Transition, TransitionKind } from './style';

export const SLIDE_OFFSET_PX = 40;
export const ZOOM_POP_PEAK_SCALE = 1.3;

/** Quadratic ease-out, mirrors Rust ease_out: p * (2 - p). */
export function easeOut(p: number): number {
    return p * (2 - p);
}

/** Quadratic ease-in, mirrors Rust ease_in: p * p. */
export function easeIn(p: number): number {
    return p * p;
}

/** Elapsed fraction of a `windowFrames`-long window at cue-relative `frame`. */
export function progress(windowFrames: number, frame: number): number {
    if (windowFrames <= 0) return 1;
    return Math.min(Math.max(frame / windowFrames, 0), 1);
}

/**
 * Kinds that render frame-by-frame segments in ASS (mirror of Rust
 * CueTransitions::needs_segments).
 */
export function needsSegments(kind: TransitionKind): boolean {
    return kind === 'slideUp' || kind === 'slideDown' || kind === 'wipeLeft' || kind === 'typewriter';
}

/** Kinds whose state changes inside the cue (mirror of Rust window_kind). */
export function isWindowKind(kind: TransitionKind): boolean {
    return (
        kind === 'slideUp' || kind === 'slideDown' || kind === 'wipeLeft' || kind === 'zoomPop' || kind === 'typewriter'
    );
}

/**
 * Mirrors Rust CueTransitions::resolve: typewriter without words to reveal,
 * or with the karaoke effect driving the words, falls back to fade.
 */
export function effectiveKind(kind: TransitionKind, karaokeEffect: boolean, wordCount: number): TransitionKind {
    if (kind === 'typewriter' && (karaokeEffect || wordCount === 0)) return 'fade';
    return kind;
}

/**
 * Slide offset in 1080-reference px: entrances decelerate in from ±40px,
 * exits accelerate away to the opposite side (mirror of Rust slide_offset).
 */
export function slideOffsetY(kind: TransitionKind, entrance: boolean, p: number): number {
    const sign = kind === 'slideUp' ? 1 : kind === 'slideDown' ? -1 : 0;
    if (sign === 0) return 0;
    return entrance ? sign * SLIDE_OFFSET_PX * (1 - easeOut(p)) : -sign * SLIDE_OFFSET_PX * easeIn(p);
}

/**
 * Wipe-left visible band as canvas-width fractions [x1, x2] (mirror of the
 * Rust `\clip` rect, which sweeps the full play width). `null` = no clip.
 * Two wipe sides intersect into one band, exactly like the Rust renderer.
 */
export function wipeBand(
    inKind: TransitionKind,
    outKind: TransitionKind,
    pIn: number,
    pOut: number,
): { x1: number; x2: number } | null {
    const inWipe = inKind === 'wipeLeft';
    const outWipe = outKind === 'wipeLeft';
    if (!inWipe && !outWipe) return null;
    return { x1: outWipe ? pOut : 0, x2: inWipe ? pIn : 1 };
}

/** Zoom-pop scale percent at the given window progresses (Rust zoom_scale). */
export function zoomScale(inKind: TransitionKind, outKind: TransitionKind, pIn: number, pOut: number): number {
    const peak = (ZOOM_POP_PEAK_SCALE - 1) * 100;
    let scale = 100;
    if (inKind === 'zoomPop') scale += peak * (1 - pIn);
    if (outKind === 'zoomPop') scale += peak * pOut;
    return scale;
}

/** Word `index` of `count` appears at `ceil(index * window / count)` frames in. */
export function typewriterRevealFrame(index: number, count: number, windowFrames: number): number {
    return Math.ceil((index * windowFrames) / Math.max(count, 1));
}

/** ... and hides at `ceil((count - index) * window / count)` frames into the exit. */
export function typewriterHideFrame(index: number, count: number, windowFrames: number): number {
    return Math.ceil(((count - index) * windowFrames) / Math.max(count, 1));
}

/**
 * Per-word visibility for a typewriter cue at cue-relative `frame`, in text
 * order (mirror of Rust typewriter_text's alpha_for).
 */
export function typewriterWords(
    text: string,
    frame: number,
    cueFrames: number,
    inKind: TransitionKind,
    inFrames: number,
    outKind: TransitionKind,
    outFrames: number,
): boolean[] {
    const words = text
        .replace(/\r\n/g, '\n')
        .split('\n')
        .flatMap((line) => line.split(/\s+/).filter(Boolean));
    const outStart = cueFrames - outFrames;
    return words.map((_, index) => {
        const revealed = inKind !== 'typewriter' || frame >= typewriterRevealFrame(index, words.length, inFrames);
        const retained =
            outKind !== 'typewriter' || frame < outStart + typewriterHideFrame(index, words.length, outFrames);
        return revealed && retained;
    });
}

export interface TransitionState {
    /** Slide offset in 1080-reference px (scale by height / 1080 at draw time). */
    dx: number;
    dy: number;
    /** Zoom-pop scale multiplier (1 = unchanged). */
    scale: number;
    /** Wipe clip band as canvas-width fractions; `null` = no clipping. */
    clip: { x1: number; x2: number } | null;
    /** Typewriter word visibility in text order; `null` = not a typewriter cue. */
    hiddenWords: boolean[] | null;
}

/**
 * Transition state at cue-relative `frame`. All curves evaluate at the frame's
 * start, matching the stepped `\pos` / `\clip` segments of the ASS renderer.
 */
export function transitionAt(
    inTransition: Transition,
    outTransition: Transition,
    frame: number,
    cueFrames: number,
    effects: Effect[],
    text: string,
): TransitionState {
    const karaoke = effects.some((effect) => effect.type === 'karaoke');
    const wordCount = text
        .replace(/\r\n/g, '\n')
        .split('\n')
        .flatMap((line) => line.split(/\s+/).filter(Boolean)).length;
    const inKind = effectiveKind(inTransition.kind, karaoke, wordCount);
    const outKind = effectiveKind(outTransition.kind, karaoke, wordCount);

    const clamp = (frames: number) => Math.min(Math.max(frames, 0), cueFrames);
    const inFrames = clamp(inTransition.durationFrames);
    let outFrames = clamp(outTransition.durationFrames);
    if (isWindowKind(inKind) && isWindowKind(outKind) && inFrames + outFrames > cueFrames) {
        outFrames = Math.max(cueFrames - inFrames, 0);
    }
    const outStart = cueFrames - outFrames;

    const pIn = progress(inFrames, frame);
    const pOut = progress(outFrames, frame - outStart);

    const dy = slideOffsetY(inKind, true, pIn) + slideOffsetY(outKind, false, pOut);
    const clip = wipeBand(inKind, outKind, pIn, pOut);
    const scale = zoomScale(inKind, outKind, pIn, pOut) / 100;
    const hiddenWords =
        inKind === 'typewriter' || outKind === 'typewriter'
            ? typewriterWords(text, frame, cueFrames, inKind, inFrames, outKind, outFrames)
            : null;

    return { dx: 0, dy, scale, clip, hiddenWords };
}
