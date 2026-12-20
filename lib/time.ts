// TypeScript mirror of src/support/subtitle/frame.rs (frame timing). Contract
// parity: same operations and rounding (half away from zero). Fps is an exact
// rational so NTSC rates stay lossless (30000/1001 instead of 29.97).

export interface Fps {
    numerator: number;
    denominator: number;
}

export function makeFps(numerator: number, denominator: number): Fps | null {
    if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) return null;
    if (numerator <= 0 || denominator <= 0) return null;
    return { numerator, denominator };
}

export function integerFps(fps: number): Fps | null {
    return makeFps(fps, 1);
}

export function asF64(fps: Fps): number {
    return fps.numerator / fps.denominator;
}

export function toSeconds(fps: Fps, frame: number): number {
    return (frame * fps.denominator) / fps.numerator;
}

/** Seconds to nearest frame index (half away from zero, like Rust f64::round). */
export function toFrame(fps: Fps, seconds: number): number {
    const frames = seconds * asF64(fps);
    const rounded = Math.sign(frames) * Math.round(Math.abs(frames));
    return rounded === 0 ? 0 : rounded;
}

/** Whole frames per second used for display timecode (29.97 counts as 30). */
export function displayRate(fps: Fps): number {
    return Math.max(1, Math.round(asF64(fps)));
}

/** Non-drop timecode HH:MM:SS:FF. */
export function timecode(fps: Fps, frame: number): string {
    const frameClamped = Math.max(0, frame);
    const rate = displayRate(fps);
    const totalSeconds = Math.floor(frameClamped / rate);
    const pad = (value: number) => String(value).padStart(2, '0');
    return (
        `${pad(Math.floor(totalSeconds / 3600))}:` +
        `${pad(Math.floor(totalSeconds / 60) % 60)}:` +
        `${pad(totalSeconds % 60)}:` +
        `${pad(frameClamped % rate)}`
    );
}

/** SRT-style HH:MM:SS,mmm, matching the artifact's transport/cue readouts. */
export function timecodeMs(fps: Fps, frame: number): string {
    const totalMs = Math.round(toSeconds(fps, Math.max(0, frame)) * 1000);
    const pad = (value: number, width = 2) => String(value).padStart(width, '0');
    const hours = Math.floor(totalMs / 3_600_000);
    const minutes = Math.floor(totalMs / 60_000) % 60;
    const seconds = Math.floor(totalMs / 1000) % 60;
    const ms = totalMs % 1000;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(ms, 3)}`;
}

/** SRT-style MM:SS,mmm (no hours), matching the artifact's cue-row readout. */
export function timecodeMsShort(fps: Fps, frame: number): string {
    const totalMs = Math.round(toSeconds(fps, Math.max(0, frame)) * 1000);
    const pad = (value: number, width = 2) => String(value).padStart(width, '0');
    const minutes = Math.floor(totalMs / 60_000);
    const seconds = Math.floor(totalMs / 1000) % 60;
    const ms = totalMs % 1000;
    return `${pad(minutes)}:${pad(seconds)},${pad(ms, 3)}`;
}

// Stricter than the Rust parse_timecode: rejects any negative part (the Rust
// side lets negative seconds/frames slip through its range checks).
export function parseTimecode(fps: Fps, text: string): number | null {
    const parts = text.trim().split(':');
    if (parts.length !== 4 || parts.some((part) => !/^\d+$/.test(part.trim()))) return null;
    const [hours, minutes, seconds, frames] = parts.map((part) => Number(part.trim()));
    const rate = displayRate(fps);
    if (minutes > 59 || seconds > 59 || frames >= rate) return null;
    return (hours * 3600 + minutes * 60 + seconds) * rate + frames;
}
