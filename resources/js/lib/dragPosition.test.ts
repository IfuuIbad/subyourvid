import { describe, expect, it } from 'vitest';

import {
    clampRatio,
    distanceFromBoxCenter,
    handlePoint,
    hitTestCue,
    hitTestHandle,
    ratioFromPointer,
    scaleFromHandleDrag,
    snapRatio,
} from './dragPosition';

describe('clampRatio', () => {
    it('keeps values inside the 5% safe area untouched', () => {
        expect(clampRatio(0.5)).toBe(0.5);
        expect(clampRatio(0.05)).toBe(0.05);
        expect(clampRatio(0.95)).toBe(0.95);
    });

    it('clamps outside the safe-area margin', () => {
        expect(clampRatio(-1)).toBe(0.05);
        expect(clampRatio(0)).toBe(0.05);
        expect(clampRatio(1)).toBe(0.95);
        expect(clampRatio(2)).toBe(0.95);
    });
});

describe('snapRatio', () => {
    it('snaps within threshold of center/thirds', () => {
        expect(snapRatio(0.51)).toBe(0.5);
        expect(snapRatio(0.49)).toBe(0.5);
        expect(snapRatio(1 / 3 + 0.01)).toBe(1 / 3);
        expect(snapRatio(2 / 3 - 0.01)).toBe(2 / 3);
    });

    it('leaves values outside every snap threshold unchanged', () => {
        expect(snapRatio(0.2)).toBe(0.2);
        expect(snapRatio(0.8)).toBe(0.8);
    });

    it('does not snap just past the threshold', () => {
        expect(snapRatio(0.5 + 0.02)).toBe(0.52);
    });
});

describe('ratioFromPointer', () => {
    const rect = { left: 100, top: 50, width: 200, height: 400 };

    it('maps a point to a clamped, snapped ratio pair', () => {
        expect(ratioFromPointer(200, 250, rect)).toEqual({ x: 0.5, y: 0.5 });
    });

    it('clamps a point outside the frame to the safe area', () => {
        expect(ratioFromPointer(-1000, -1000, rect)).toEqual({ x: 0.05, y: 0.05 });
    });
});

describe('hitTestCue', () => {
    const boxes = new Map([
        [1, { left: 0, top: 0, width: 10, height: 10 }],
        [2, { left: 5, top: 5, width: 10, height: 10 }],
    ]);

    it('returns null outside every box', () => {
        expect(hitTestCue(100, 100, boxes)).toBeNull();
    });

    it('returns the box containing the point', () => {
        expect(hitTestCue(2, 2, boxes)).toBe(1);
    });

    it('prefers the later (topmost-drawn) box on overlap', () => {
        expect(hitTestCue(7, 7, boxes)).toBe(2);
    });
});

describe('corner-handle resize', () => {
    const box = { left: 100, top: 50, width: 40, height: 20 };

    it('places the handle at the bottom-right corner', () => {
        expect(handlePoint(box)).toEqual({ x: 140, y: 70 });
    });

    it('hit-tests within the handle radius of the corner only', () => {
        expect(hitTestHandle(140, 70, box)).toBe(true);
        expect(hitTestHandle(145, 75, box)).toBe(true);
        expect(hitTestHandle(160, 70, box)).toBe(false);
        expect(hitTestHandle(140, 70, undefined)).toBe(false);
    });

    it('measures distance from the box center', () => {
        expect(distanceFromBoxCenter(120, 60, box)).toBe(0);
        expect(distanceFromBoxCenter(140, 60, box)).toBe(20);
    });

    it('scales proportionally to the change in distance from center', () => {
        // Center (120,60); starting distance 200: doubling the distance doubles scale.
        expect(scaleFromHandleDrag(520, 60, box, 1, 200)).toBeCloseTo(2);
        expect(scaleFromHandleDrag(170, 60, box, 1, 200)).toBeCloseTo(0.25);
    });

    it('clamps scale to the same 10%-400% range as the Skala field', () => {
        expect(scaleFromHandleDrag(100000, 60, box, 1, 200)).toBe(4);
        expect(scaleFromHandleDrag(120.001, 60, box, 1, 200)).toBe(0.1);
    });
});
