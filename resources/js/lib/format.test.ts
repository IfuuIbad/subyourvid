import { describe, expect, it } from 'vitest';

import { formatFps } from './format';

describe('formatFps', () => {
    it('shows integer rates as a rational', () => {
        expect(formatFps({ numerator: 25, denominator: 1 })).toBe('25/1 fps');
    });

    it('keeps NTSC rates exact', () => {
        expect(formatFps({ numerator: 30000, denominator: 1001 })).toBe('30000/1001 fps');
    });
});
