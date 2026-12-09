import { describe, expect, it } from 'vitest';

import { displayRate, integerFps, makeFps, parseTimecode, timecode, toFrame, toSeconds } from './time';

describe('frame timing parity with src/support/subtitle/frame.rs', () => {
    const fps30 = integerFps(30)!;
    const ntsc = makeFps(30000, 1001)!;

    it('makeFps rejects non-positive parts and keeps NTSC exact', () => {
        expect(makeFps(30, 0)).toBeNull();
        expect(makeFps(0, 1)).toBeNull();
        expect(makeFps(-30, 1)).toBeNull();
        expect(integerFps(0)).toBeNull();
        expect(integerFps(30)).toEqual({ numerator: 30, denominator: 1 });
        expect(ntsc).toEqual({ numerator: 30000, denominator: 1001 });
    });

    it('converts frames to seconds and back at 30 fps', () => {
        expect(toSeconds(fps30, 90)).toBe(3);
        expect(toFrame(fps30, 3)).toBe(90);

        for (const frame of [0, 1, 29, 30, 1800, 30 * 59 + 29]) {
            expect(toFrame(fps30, toSeconds(fps30, frame))).toBe(frame);
        }
        for (const seconds of [0, 0.016, 0.017, 1.004, 12.4, 59.9]) {
            const frame = toFrame(fps30, seconds);
            expect(Math.abs(toSeconds(fps30, frame) - seconds)).toBeLessThanOrEqual(0.5 / 30);
        }
    });

    it('rounds seconds to frame half away from zero', () => {
        expect(toFrame(fps30, 1.004)).toBe(30);
        expect(toFrame(fps30, 0.016)).toBe(0);
        expect(toFrame(fps30, 0.017)).toBe(1);
        expect(toFrame(fps30, -1)).toBe(-30);
        // a true tie: Math.round alone gives 0 here because it rounds toward +Infinity
        expect(toFrame(integerFps(2)!, -0.25)).toBe(-1);
    });

    it('ntsc frames are exact rationals, not 29.97', () => {
        expect(toSeconds(ntsc, 30000)).toBeCloseTo(1001, 9);
        expect(toFrame(ntsc, 1001)).toBe(30000);
        expect(toSeconds(ntsc, 1)).toBeCloseTo(1001 / 30000, 12);

        for (const frame of [0, 1, 29, 29970, 30000]) {
            expect(toFrame(ntsc, toSeconds(ntsc, frame))).toBe(frame);
        }
    });

    it('timecode uses the display rate and parses back', () => {
        expect(displayRate(fps30)).toBe(30);
        expect(displayRate(ntsc)).toBe(30);

        expect(timecode(fps30, 0)).toBe('00:00:00:00');
        expect(timecode(fps30, 29)).toBe('00:00:00:29');
        expect(timecode(fps30, 30)).toBe('00:00:01:00');
        expect(timecode(fps30, 30 * 3661 + 17)).toBe('01:01:01:17');
        expect(timecode(ntsc, 30)).toBe('00:00:01:00');

        expect(parseTimecode(fps30, '00:00:01:00')).toBe(30);
        expect(parseTimecode(fps30, '01:01:01:17')).toBe(30 * 3661 + 17);
        expect(parseTimecode(fps30, '00:00:00:30')).toBeNull();
        expect(parseTimecode(fps30, '00:60:00:00')).toBeNull();
        expect(parseTimecode(fps30, 'bogus')).toBeNull();
    });

    it('timecode roundtrips through parse at 30 and ntsc', () => {
        for (const frame of [0, 1, 29, 30, 30 * 3661 + 17]) {
            expect(parseTimecode(fps30, timecode(fps30, frame))).toBe(frame);
        }
        // NTSC timecode runs on the display rate, so it snaps to the 30 fps grid
        expect(parseTimecode(ntsc, timecode(ntsc, 30))).toBe(30);
    });

    it('negative frames clamp to zero in timecode', () => {
        expect(timecode(fps30, -10)).toBe('00:00:00:00');
    });
});
