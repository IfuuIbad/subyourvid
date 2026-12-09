import type { Fps } from '../../../lib/time';

/** Rational fps for display: `30/1 fps`, `30000/1001 fps`. */
export function formatFps(fps: Fps): string {
    return `${fps.numerator}/${fps.denominator} fps`;
}

// Timecodes (mm:ss.cc) are locale-neutral by design, so formatTime stays raw.
export function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const rest = seconds - minutes * 60;
    return `${String(minutes).padStart(2, '0')}:${rest.toFixed(2).padStart(5, '0')}`;
}

export function formatTimeShort(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const rest = Math.round(seconds - minutes * 60);
    return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function formatDate(iso: string, locale: string): string {
    // shortcut: date-only ISO strings parse as UTC; pin local midnight so the day never shifts west of UTC
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(
        new Date(`${iso}T00:00:00`),
    );
}

export function formatNumber(value: number, locale: string): string {
    return new Intl.NumberFormat(locale).format(value);
}
