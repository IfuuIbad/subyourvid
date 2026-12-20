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

function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b);
}

/** `1920 × 1080 · 16:9`, locale-neutral like formatTime. */
export function formatResolution(width: number, height: number): string {
    const divisor = gcd(width, height) || 1;
    return `${width} × ${height} · ${width / divisor}:${height / divisor}`;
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

export function formatDateTime(iso: string, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(iso));
}

export function formatNumber(value: number, locale: string): string {
    return new Intl.NumberFormat(locale).format(value);
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export function formatBytes(bytes: number, locale: string): string {
    if (bytes <= 0) return `0 ${BYTE_UNITS[0]}`;
    const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
    const value = bytes / 1024 ** exponent;
    const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: exponent === 0 ? 0 : 1 }).format(value);
    return `${formatted} ${BYTE_UNITS[exponent]}`;
}
