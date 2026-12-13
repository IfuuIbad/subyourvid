// Per-speaker avatar (vtuber-style) overlay: position/size ratios, the 3
// display modes, and the speaking-window math behind the entrance/exit
// motion. Mirrors src/support/subtitle/avatar.rs — keep both sides in sync
// so the preview canvas and the burned export agree.

import type { Position } from './style';

export type AvatarDisplayMode = 'subtitle' | 'name' | 'avatar';

/** Default avatar height as a ratio of the frame height (25-30% spec; mid of the range). */
export const DEFAULT_AVATAR_SIZE = 0.27;

/** Same 5% safe-area margin as the subtitle drag override (dragPosition.ts). */
export const AVATAR_SAFE_MARGIN = 0.05;

/** Entrance: fade + rise on speech start (docs/DESIGN.md `--sy-dur-slow`, 12px lift). */
export const AVATAR_ENTRANCE_MS = 200;
export const AVATAR_ENTRANCE_RISE_PX = 12;
/** Exit: fade only, no rise, once the speaking run ends. */
export const AVATAR_EXIT_MS = 150;

/** Bottom-right corner (opposite the default bottom-center caption), clamped so the avatar's own edge never crosses the safe area. */
export function defaultAvatarPosition(size: number = DEFAULT_AVATAR_SIZE): Position {
    const inset = AVATAR_SAFE_MARGIN + size / 2;
    return { x: 1 - inset, y: 1 - inset };
}

/**
 * `avatar` mode only renders the image when one was uploaded; otherwise it
 * falls back to a name tag rather than showing nothing.
 */
export function effectiveDisplayMode(mode: AvatarDisplayMode, hasAvatarImage: boolean): AvatarDisplayMode {
    if (mode === 'avatar' && !hasAvatarImage) return 'name';
    return mode;
}

export interface SpeakingWindow {
    active: boolean;
    /** Frames since this contiguous speaking run started (drives the entrance fade+rise). */
    elapsedFrames: number;
    /** Frames until this contiguous run ends (drives the exit fade); 0 when inactive. */
    remainingFrames: number;
}

const INACTIVE: SpeakingWindow = { active: false, elapsedFrames: 0, remainingFrames: 0 };

/**
 * Whether `speakerId` is speaking at `frame`, merging adjacent/overlapping
 * cues into one contiguous run first (mirrors the Rust `speaking_segments`
 * merge that builds the export's `enable=between(...)` windows), so the
 * avatar only shows while that speaker actually has an active cue.
 */
export function speakingWindow(
    cues: ReadonlyArray<{ startFrame: number; endFrame: number; speakerId?: number }>,
    speakerId: number,
    frame: number,
): SpeakingWindow {
    const ranges = mergeFrameRanges(
        cues.filter((cue) => cue.speakerId === speakerId).map((cue) => ({ start: cue.startFrame, end: cue.endFrame })),
    );
    const segment = ranges.find((range) => frame >= range.start && frame < range.end);
    if (!segment) return INACTIVE;
    return { active: true, elapsedFrames: frame - segment.start, remainingFrames: segment.end - frame };
}

function mergeFrameRanges(ranges: Array<{ start: number; end: number }>): Array<{ start: number; end: number }> {
    const sorted = [...ranges].sort((a, b) => a.start - b.start);
    const merged: Array<{ start: number; end: number }> = [];
    for (const range of sorted) {
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
        else merged.push({ ...range });
    }
    return merged;
}
