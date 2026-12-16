import { describe, expect, it } from 'vitest';

import { formatBytes, formatDateTime, formatFps } from './format';

describe('formatFps', () => {
    it('shows integer rates as a rational', () => {
        expect(formatFps({ numerator: 25, denominator: 1 })).toBe('25/1 fps');
    });

    it('keeps NTSC rates exact', () => {
        expect(formatFps({ numerator: 30000, denominator: 1001 })).toBe('30000/1001 fps');
    });
});

describe('formatBytes', () => {
    it('shows zero and negative byte counts as 0 B', () => {
        expect(formatBytes(0, 'en')).toBe('0 B');
        expect(formatBytes(-5, 'en')).toBe('0 B');
    });

    it('stays in whole bytes under 1 KB', () => {
        expect(formatBytes(512, 'en')).toBe('512 B');
    });

    it('picks the largest unit that keeps the value readable', () => {
        expect(formatBytes(1536, 'en')).toBe('1.5 KB');
        expect(formatBytes(5 * 1024 * 1024, 'en')).toBe('5 MB');
        expect(formatBytes(2.5 * 1024 * 1024 * 1024, 'en')).toBe('2.5 GB');
    });
});

describe('formatDateTime', () => {
    it('includes both the date and a time of day', () => {
        const iso = '2026-03-05T14:30:00Z';
        const formatted = formatDateTime(iso, 'en');
        expect(formatted).toBe(
            new Intl.DateTimeFormat('en', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            }).format(new Date(iso)),
        );
        expect(formatted).toContain('2026');
    });
});
