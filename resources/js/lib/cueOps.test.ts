import { describe, expect, it } from 'vitest';

import { DEFAULT_INSERT_FRAMES, cueMoveResult, dragFrame, insertCueTiming } from './cueOps';
import { addCue, type Cue, type SubtitleDoc } from '../../../lib/subtitle';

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

// Context-menu "Sisipkan sesudah" flow: timing from insertCueTiming + addCue.
describe('context menu insert-after', () => {
    it('lands the new cue exactly after the selected cue, sorted', () => {
        const doc: SubtitleDoc = {
            version: 1,
            fps: { numerator: 30, denominator: 1 },
            cues: [cue(1, 100, 130), cue(2, 200, 260)],
            nextId: 3,
        };
        const { startFrame, endFrame } = insertCueTiming(doc.cues, 'after', 2, 0);
        const id = addCue(doc, startFrame, endFrame, '');
        const created = doc.cues.find((entry) => entry.id === id);
        expect(created).toMatchObject({ startFrame: 260, endFrame: 320, text: '' });
        expect(doc.cues.map((entry) => entry.id)).toEqual([1, 2, id]);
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

// Timeline row drag (speaker reassignment): dropping a cue on another
// speaker's row must never touch its timing, and sliding it horizontally
// must never touch its speaker.
describe('cueMoveResult', () => {
    const start = { startFrame: 100, endFrame: 160 };

    it('reassigns the speaker and leaves timing untouched on a pure row move', () => {
        const result = cueMoveResult(start, start, 1, 1, 2);
        expect(result).toEqual({ startFrame: 100, endFrame: 160, speakerId: 2 });
    });

    it('drops onto the unassigned row by clearing the speaker', () => {
        const result = cueMoveResult(start, start, 1, 1, null);
        expect(result).toEqual({ startFrame: 100, endFrame: 160, speakerId: undefined });
    });

    it('moves timing and leaves the speaker untouched when the row did not change', () => {
        const preview = { startFrame: 120, endFrame: 180 };
        const result = cueMoveResult(start, preview, 1, 1, 1);
        expect(result).toEqual({ startFrame: 120, endFrame: 180, speakerId: 1 });
    });

    it('commits both when timing and row change together, as one result', () => {
        const preview = { startFrame: 120, endFrame: 180 };
        const result = cueMoveResult(start, preview, 1, 1, 2);
        expect(result).toEqual({ startFrame: 120, endFrame: 180, speakerId: 2 });
    });

    it('returns null for a click with no real drag (same timing, same row)', () => {
        expect(cueMoveResult(start, start, 1, 1, 1)).toBeNull();
    });

    it('treats a stale/no speaker (undefined) origin same as the unassigned row', () => {
        const result = cueMoveResult(start, start, undefined, null, 3);
        expect(result).toEqual({ startFrame: 100, endFrame: 160, speakerId: 3 });
    });
});
