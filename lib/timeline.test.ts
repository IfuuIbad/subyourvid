import { describe, expect, it } from 'vitest';

import {
    defaultFrom,
    deleteSegment,
    fromSegments,
    outputToSource,
    reorder,
    splitAt,
    totalFrames,
    trimEdge,
} from './timeline';

describe('timeline domain parity with src/support/timeline.rs', () => {
    it('defaultFrom covers the whole source', () => {
        const timeline = defaultFrom(300);
        expect(timeline.segments).toEqual([{ id: 1, sourceIn: 0, sourceOut: 300 }]);
        expect(totalFrames(timeline)).toBe(300);
        expect(() => defaultFrom(0)).toThrow('invalid segment 1: source_in 0 must be >= 0 and < source_out 0');
    });

    it('splitAt divides the playing segment in output time', () => {
        const timeline = fromSegments([
            { id: 1, sourceIn: 1000, sourceOut: 1100 },
            { id: 2, sourceIn: 0, sourceOut: 200 },
        ]);

        expect(splitAt(timeline, 150)).toEqual([2, 3]);
        expect(timeline.segments).toEqual([
            { id: 1, sourceIn: 1000, sourceOut: 1100 },
            { id: 2, sourceIn: 0, sourceOut: 50 },
            { id: 3, sourceIn: 50, sourceOut: 200 },
        ]);
        expect(totalFrames(timeline)).toBe(300);
    });

    it('splitAt rejects segment boundaries and out-of-range frames', () => {
        const timeline = defaultFrom(300);
        expect(() => splitAt(timeline, 0)).toThrow('output frame 0 must lie strictly inside a segment');
        for (const frame of [300, 301, -1]) {
            expect(() => splitAt(timeline, frame)).toThrow(`output frame ${frame} lies outside the timeline`);
        }

        const two = fromSegments([
            { id: 1, sourceIn: 0, sourceOut: 100 },
            { id: 2, sourceIn: 100, sourceOut: 200 },
        ]);
        expect(() => splitAt(two, 100)).toThrow('output frame 100 must lie strictly inside a segment');
        expect(two.segments).toHaveLength(2);
    });

    it('deleteSegment removes it and keeps the last one', () => {
        const timeline = fromSegments([
            { id: 1, sourceIn: 0, sourceOut: 100 },
            { id: 2, sourceIn: 100, sourceOut: 300 },
        ]);

        const removed = deleteSegment(timeline, 1);
        expect(removed.sourceOut).toBe(100);
        expect(totalFrames(timeline)).toBe(200);
        expect(() => deleteSegment(timeline, 2)).toThrow('a timeline needs at least one segment');
        expect(() => deleteSegment(timeline, 9)).toThrow('segment 9 not found');
    });

    it('trimEdge moves one edge and rejects crossing or overlapping', () => {
        const timeline = fromSegments([
            { id: 1, sourceIn: 0, sourceOut: 100 },
            { id: 2, sourceIn: 150, sourceOut: 300 },
        ]);

        trimEdge(timeline, 1, 'out', 80);
        trimEdge(timeline, 2, 'in', 120);
        trimEdge(timeline, 1, 'out', 110);
        expect(timeline.segments).toEqual([
            { id: 1, sourceIn: 0, sourceOut: 110 },
            { id: 2, sourceIn: 120, sourceOut: 300 },
        ]);

        expect(() => trimEdge(timeline, 1, 'out', 0)).toThrow('invalid trim edge frame 0 for segment 1');
        expect(() => trimEdge(timeline, 1, 'in', -5)).toThrow('invalid trim edge frame -5 for segment 1');
        expect(() => trimEdge(timeline, 2, 'in', 70)).toThrow('segment source ranges of 1 and 2 overlap');
        expect(() => trimEdge(timeline, 9, 'in', 130)).toThrow('segment 9 not found');
    });

    it('reorder moves a segment to its new output position', () => {
        const timeline = fromSegments([
            { id: 1, sourceIn: 0, sourceOut: 100 },
            { id: 2, sourceIn: 100, sourceOut: 200 },
            { id: 3, sourceIn: 200, sourceOut: 300 },
        ]);

        reorder(timeline, 3, 0);
        expect(timeline.segments.map((segment) => segment.id)).toEqual([3, 1, 2]);

        expect(() => reorder(timeline, 3, 5)).toThrow('position 5 is outside the segment list of length 3');
        expect(() => reorder(timeline, 9, 0)).toThrow('segment 9 not found');
    });

    it('outputToSource maps through each segment', () => {
        const timeline = fromSegments([
            { id: 1, sourceIn: 1000, sourceOut: 1100 },
            { id: 2, sourceIn: 0, sourceOut: 200 },
        ]);

        expect(outputToSource(timeline, 0)).toBe(1000);
        expect(outputToSource(timeline, 100)).toBe(0);
        expect(outputToSource(timeline, 150)).toBe(50);
        expect(outputToSource(timeline, 299)).toBe(199);
        expect(() => outputToSource(timeline, 300)).toThrow('output frame 300 lies outside the timeline');
        expect(() => outputToSource(timeline, -1)).toThrow('output frame -1 lies outside the timeline');
    });

    it('fromSegments rejects bad ranges, overlaps and duplicate ids', () => {
        expect(() => fromSegments([])).toThrow('a timeline needs at least one segment');
        expect(() => fromSegments([{ id: 1, sourceIn: 50, sourceOut: 50 }])).toThrow(
            'invalid segment 1: source_in 50 must be >= 0 and < source_out 50',
        );
        expect(() => fromSegments([{ id: 1, sourceIn: -5, sourceOut: 50 }])).toThrow(
            'invalid segment 1: source_in -5 must be >= 0 and < source_out 50',
        );
        expect(() =>
            fromSegments([
                { id: 1, sourceIn: 0, sourceOut: 110 },
                { id: 2, sourceIn: 100, sourceOut: 200 },
            ]),
        ).toThrow('segment source ranges of 1 and 2 overlap');
        expect(() =>
            fromSegments([
                { id: 1, sourceIn: 100, sourceOut: 200 },
                { id: 1, sourceIn: 0, sourceOut: 100 },
            ]),
        ).toThrow('duplicate segment id 1');
    });

    it('new segment ids keep increasing after splits', () => {
        const timeline = defaultFrom(300);
        splitAt(timeline, 100);
        const [, right] = splitAt(timeline, 150);
        expect(right).toBe(3);
    });
});
