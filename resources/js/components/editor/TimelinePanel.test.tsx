import { describe, expect, it } from 'vitest';

import { laneLayout, laneRect } from './TimelinePanel';

function rectOf(cue: { id: number; startFrame: number; endFrame: number }, lanes: ReturnType<typeof laneLayout>) {
    const { lane, laneCount } = lanes[cue.id];
    return { ...laneRect(lane, laneCount), left: cue.startFrame, width: cue.endFrame - cue.startFrame };
}

function contains(rect: { top: number; height: number }, y: number): boolean {
    return y >= rect.top && y < rect.top + rect.height;
}

describe('laneLayout', () => {
    it('gives a single, full-band lane when nothing overlaps', () => {
        const cues = [
            { id: 1, startFrame: 0, endFrame: 30 },
            { id: 2, startFrame: 30, endFrame: 60 },
        ];
        const lanes = laneLayout(cues);
        expect(lanes).toEqual({ 1: { lane: 0, laneCount: 1 }, 2: { lane: 0, laneCount: 1 } });
    });

    it('stacks a fully overlapping pair into two lanes with disjoint y-ranges', () => {
        // Same speaker row, identical start/end — the exact fit-zoom case from F-2
        // where both bars used to share one rect and only the topmost was clickable.
        const cues = [
            { id: 1, startFrame: 0, endFrame: 60 },
            { id: 2, startFrame: 0, endFrame: 60 },
        ];
        const lanes = laneLayout(cues);
        expect(lanes).toEqual({ 1: { lane: 0, laneCount: 2 }, 2: { lane: 1, laneCount: 2 } });

        const rectA = rectOf(cues[0], lanes);
        const rectB = rectOf(cues[1], lanes);
        expect(rectA.top + rectA.height).toBeLessThanOrEqual(rectB.top);
    });

    it('three-way overlap gets three non-overlapping lanes', () => {
        const cues = [
            { id: 1, startFrame: 0, endFrame: 90 },
            { id: 2, startFrame: 30, endFrame: 60 },
            { id: 3, startFrame: 45, endFrame: 120 },
        ];
        const lanes = laneLayout(cues);
        const rects = cues.map((cue) => rectOf(cue, lanes));
        for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
                const overlap =
                    rects[i].top < rects[j].top + rects[j].height && rects[j].top < rects[i].top + rects[i].height;
                expect(overlap).toBe(false);
            }
        }
    });

    it('a freed lane is reused instead of colliding with a still-open one (3-cue chain)', () => {
        // cue1 ends before cue3 starts, so cue3 should reuse cue1's lane — not
        // share cue2's, even though cue2 is still open and overlaps cue3.
        const cues = [
            { id: 1, startFrame: 0, endFrame: 10 },
            { id: 2, startFrame: 5, endFrame: 20 },
            { id: 3, startFrame: 12, endFrame: 15 },
        ];
        const lanes = laneLayout(cues);
        expect(lanes).toEqual({
            1: { lane: 0, laneCount: 2 },
            2: { lane: 1, laneCount: 2 },
            3: { lane: 0, laneCount: 2 },
        });
    });

    it('click hit-testing: a point in either bar resolves to the right cue, not always the topmost', () => {
        const cues = [
            { id: 1, startFrame: 0, endFrame: 60 },
            { id: 2, startFrame: 0, endFrame: 60 },
        ];
        const lanes = laneLayout(cues);
        const rectA = rectOf(cues[0], lanes);
        const rectB = rectOf(cues[1], lanes);

        const hit = (y: number) => cues.find((cue) => contains(rectOf(cue, lanes), y))?.id;
        expect(hit(rectA.top + 1)).toBe(1);
        expect(hit(rectB.top + 1)).toBe(2);
    });
});
