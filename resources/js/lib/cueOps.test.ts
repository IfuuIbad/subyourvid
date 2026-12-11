import { describe, expect, it } from 'vitest';

import { DEFAULT_INSERT_FRAMES, dragFrame, insertCueTiming } from './cueOps';
import type { Cue } from '../../../lib/subtitle';

const cue = (id: number, startFrame: number, endFrame: number): Cue => ({
    id,
    startFrame,
    endFrame,
    text: `cue ${id}`,
});

describe('insertCueTiming', () => {
    const cues = [cue(1, 100, 130), cue(2, 200, 260)];

    it('inserts before the selected cue, adjacent and with its duration', () => {
        expect(insertCueTiming(cues, 'before', 2, 0)).toEqual({ startFrame: 140, endFrame: 200 });
    });

    it('inserts after the selected cue, adjacent and with its duration', () => {
        expect(insertCueTiming(cues, 'after', 2, 0)).toEqual({ startFrame: 260, endFrame: 320 });
    });

    it('clamps before-insert at frame 0 when the cue sits at the start', () => {
        expect(insertCueTiming([cue(3, 10, 40)], 'before', 3, 0)).toEqual({ startFrame: 0, endFrame: 10 });
    });

    it('keeps a minimum one-frame cue when clamped to a zero-length edge', () => {
        expect(insertCueTiming([cue(1, 0, 30)], 'before', 1, 0)).toEqual({ startFrame: 0, endFrame: 1 });
    });

    it('inserts at the playhead when nothing is selected or the list is empty', () => {
        expect(insertCueTiming(cues, 'before', null, 42)).toEqual({
            startFrame: 42,
            endFrame: 42 + DEFAULT_INSERT_FRAMES,
        });
        expect(insertCueTiming([], 'after', 7, 15)).toEqual({ startFrame: 15, endFrame: 15 + DEFAULT_INSERT_FRAMES });
    });

    it('clamps the playhead insert at frame 0', () => {
        expect(insertCueTiming(cues, 'after', null, -5)).toEqual({ startFrame: 0, endFrame: DEFAULT_INSERT_FRAMES });
    });
});

describe('dragFrame', () => {
    const opts = { snap: true, free: false, pxPerFrame: 2, snapPx: 8 };

    it('always lands on integer frames', () => {
        expect(dragFrame(10.4, [], opts)).toBe(10);
        expect(dragFrame(10.6, [], opts)).toBe(11);
    });

    it('snaps to a neighbor edge within the pixel threshold', () => {
        expect(dragFrame(103, [100], opts)).toBe(100);
    });

    it('ignores edges outside the threshold', () => {
        expect(dragFrame(120, [100], opts)).toBe(120);
    });

    it('free mode (Shift held) skips edge snap but keeps frame rounding', () => {
        expect(dragFrame(103, [100], { ...opts, free: true })).toBe(103);
        expect(dragFrame(103.6, [100], { ...opts, free: true })).toBe(104);
    });

    it('snap toggle off skips edge snap too', () => {
        expect(dragFrame(103, [100], { ...opts, snap: false })).toBe(103);
    });
});
