import { describe, expect, it } from 'vitest';

import {
    createDoc,
    applyThemeAll,
    moveSegment,
    outputRangeOf,
    removeSegment,
    snapSourceFrame,
    splitSegment,
    trimSegment,
    type EditorDoc,
} from './editor-doc';
import { defaultTextStyle, type TextStyle } from './style';
import { type Cue } from './subtitle';
import { emptyStack, push, redo, undo, type UndoStack } from './undo';

function cue(id: number, startFrame: number, endFrame: number, text: string): Cue {
    return { id, startFrame, endFrame, text };
}

function spans(cues: Cue[]): Array<[number, number]> {
    return cues.map((c) => [c.startFrame, c.endFrame]);
}

describe('editor doc segment ops', () => {
    it('createDoc starts as the default single segment with the given cues', () => {
        const doc = createDoc(300, [cue(1, 0, 50, 'hello')]);
        expect(doc.timeline.segments).toEqual([{ id: 1, sourceIn: 0, sourceOut: 300 }]);
        expect(doc.cues).toEqual([cue(1, 0, 50, 'hello')]);
        expect(outputRangeOf(doc.timeline, 1)).toEqual({ start: 0, end: 300 });
    });

    it('splitSegment leaves cues untouched (output space unchanged)', () => {
        const doc = createDoc(300, [cue(1, 0, 50, 'a'), cue(2, 100, 200, 'b')]);
        const split = splitSegment(doc, 100);
        expect(split.timeline.segments).toEqual([
            { id: 1, sourceIn: 0, sourceOut: 100 },
            { id: 2, sourceIn: 100, sourceOut: 300 },
        ]);
        expect(split.cues).toEqual(doc.cues);
    });

    it('removeSegment fires cutRange over the deleted output range', () => {
        // Fixture mirrors the Rust timeline tests: segment 1 = output [0, 100),
        // segment 2 = output [100, 300).
        const doc: EditorDoc = {
            timeline: {
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 100 },
                    { id: 2, sourceIn: 100, sourceOut: 300 },
                ],
                nextId: 3,
            },
            cues: [cue(1, 0, 50, 'before'), cue(2, 80, 120, 'straddle'), cue(3, 150, 260, 'after')],
            baseStyle: defaultTextStyle(),
        };
        const next = removeSegment(doc, 1);
        expect(next.timeline.segments).toEqual([{ id: 2, sourceIn: 100, sourceOut: 300 }]);
        expect(spans(next.cues)).toEqual([
            [0, 20],
            [50, 160],
        ]);
        expect(next.cues.map((c) => c.text)).toEqual(['straddle', 'after']);
    });

    it('moveSegment keeps cue times in output space (stamped semantic)', () => {
        const doc: EditorDoc = {
            timeline: {
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 100 },
                    { id: 2, sourceIn: 100, sourceOut: 200 },
                    { id: 3, sourceIn: 200, sourceOut: 300 },
                ],
                nextId: 4,
            },
            cues: [cue(1, 50, 80, 'stays at 50')],
            baseStyle: defaultTextStyle(),
        };
        const next = moveSegment(doc, 3, 0);
        expect(next.timeline.segments.map((s) => s.id)).toEqual([3, 1, 2]);
        expect(next.cues).toEqual(doc.cues);
    });

    it('trimSegment out-edge shrink cuts the tail output range', () => {
        const doc: EditorDoc = {
            timeline: {
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 100 },
                    { id: 2, sourceIn: 100, sourceOut: 300 },
                ],
                nextId: 3,
            },
            cues: [cue(1, 50, 80, 'before'), cue(2, 260, 290, 'straddle tail'), cue(3, 285, 295, 'dies')],
            baseStyle: defaultTextStyle(),
        };
        // Segment 2 spans output [100, 300); trimming sourceOut 300 -> 280 cuts output [280, 300).
        const next = trimSegment(doc, 2, 'out', 280);
        expect(next.timeline.segments[1]).toEqual({ id: 2, sourceIn: 100, sourceOut: 280 });
        expect(spans(next.cues)).toEqual([
            [50, 80],
            [260, 280],
        ]);
        expect(next.cues.map((c) => c.text)).toEqual(['before', 'straddle tail']);
    });

    it('trimSegment in-edge shrink cuts the head output range', () => {
        const doc: EditorDoc = {
            timeline: {
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 100 },
                    { id: 2, sourceIn: 100, sourceOut: 300 },
                ],
                nextId: 3,
            },
            cues: [cue(1, 50, 80, 'before'), cue(2, 90, 120, 'straddle head'), cue(3, 150, 190, 'shifts')],
            baseStyle: defaultTextStyle(),
        };
        // Segment 2 spans output [100, 300); trimming sourceIn 100 -> 120 cuts output [100, 120).
        const next = trimSegment(doc, 2, 'in', 120);
        expect(next.timeline.segments[1]).toEqual({ id: 2, sourceIn: 120, sourceOut: 300 });
        expect(spans(next.cues)).toEqual([
            [50, 80],
            [90, 100],
            [130, 170],
        ]);
    });

    it('trimSegment grow shifts later cues right and stretches a straddling cue', () => {
        const doc: EditorDoc = {
            timeline: {
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 100 },
                    { id: 2, sourceIn: 150, sourceOut: 300 },
                ],
                nextId: 3,
            },
            cues: [cue(1, 50, 80, 'before'), cue(2, 90, 120, 'straddle head'), cue(3, 150, 190, 'shifts')],
            baseStyle: defaultTextStyle(),
        };
        // Grow the in edge into the source gap: sourceIn 150 -> 130 inserts output [100, 120).
        const next = trimSegment(doc, 2, 'in', 130);
        expect(next.timeline.segments[1]).toEqual({ id: 2, sourceIn: 130, sourceOut: 300 });
        expect(spans(next.cues)).toEqual([
            [50, 80],
            [90, 140],
            [170, 210],
        ]);
    });

    it('keeps the Rust domain error messages on invalid ops', () => {
        const doc = createDoc(300);
        expect(() => splitSegment(doc, 0)).toThrow('output frame 0 must lie strictly inside a segment');
        expect(() => removeSegment(doc, 1)).toThrow('a timeline needs at least one segment');
        expect(() => trimSegment(doc, 1, 'out', 0)).toThrow('invalid trim edge frame 0 for segment 1');
    });

    it('snapSourceFrame rounds to frames and snaps to neighbor edges', () => {
        expect(snapSourceFrame(10.4, [], 5)).toBe(10);
        expect(snapSourceFrame(10.6, [], 5)).toBe(11);
        expect(snapSourceFrame(12.2, [20], 5)).toBe(12);
        expect(snapSourceFrame(16.2, [20], 5)).toBe(20);
        expect(snapSourceFrame(24.8, [20], 5)).toBe(20);
        expect(snapSourceFrame(26.2, [20], 5)).toBe(26);
    });
});

describe('editing flow with undo (trim -> split -> delete -> reorder, undo all back)', () => {
    it('reconciles cues after each op and restores everything on undo', () => {
        let doc: EditorDoc = createDoc(300, [
            cue(1, 20, 60, 'early'),
            cue(2, 100, 160, 'middle'),
            cue(3, 220, 280, 'late'),
        ]);
        let stack: UndoStack<EditorDoc> = emptyStack();
        const apply = (label: string, next: EditorDoc) => {
            stack = push(stack, { label, before: doc, after: next });
            doc = next;
        };

        const original = doc;

        // Trim: shrink segment 1's out edge 300 -> 250 cuts output [250, 300).
        apply('trim', trimSegment(doc, 1, 'out', 250));
        expect(spans(doc.cues)).toEqual([
            [20, 60],
            [100, 160],
            [220, 250],
        ]);

        // Split at output 120 -> segments [0,120) + [120,250); cues unchanged.
        apply('split', splitSegment(doc, 120));
        expect(doc.timeline.segments.map((s) => s.id)).toEqual([1, 2]);
        expect(spans(doc.cues)).toEqual([
            [20, 60],
            [100, 160],
            [220, 250],
        ]);

        // Delete segment 2 = output [120, 250): cues inside die, straddlers clamp.
        apply('delete', removeSegment(doc, 2));
        expect(doc.timeline.segments.map((s) => s.id)).toEqual([1]);
        expect(spans(doc.cues)).toEqual([
            [20, 60],
            [100, 120],
        ]);

        // Reorder needs two segments: split again at 60, then move the tail first.
        apply('split2', splitSegment(doc, 60));
        const tailId = doc.timeline.segments[1].id;
        apply('reorder', moveSegment(doc, tailId, 0));
        expect(doc.timeline.segments.map((s) => s.id)).toEqual([tailId, 1]);
        // Stamped semantic: cue times do not move on reorder.
        expect(spans(doc.cues)).toEqual([
            [20, 60],
            [100, 120],
        ]);

        // Undo all the way back: every step restores both timeline and cues.
        for (let i = 0; i < 5; i++) {
            const result = undo(stack, doc);
            expect(result).not.toBeNull();
            stack = result!.stack;
            doc = result!.state;
        }
        expect(doc).toEqual(original);
        expect(undo(stack, doc)).toBeNull();

        // And redo all the way forward again.
        for (let i = 0; i < 5; i++) {
            const result = redo(stack, doc);
            expect(result).not.toBeNull();
            stack = result!.stack;
            doc = result!.state;
        }
        expect(doc.timeline.segments.map((s) => s.id)).toEqual([tailId, 1]);
        expect(redo(stack, doc)).toBeNull();
    });
});

describe('apply theme to all (batch)', () => {
    it('replaces the theme and clears every override in one undoable step', () => {
        const doc = createDoc(
            300,
            [
                { ...cue(1, 0, 50, 'a'), style: { italic: true } },
                cue(2, 100, 150, 'b'),
                { ...cue(3, 200, 250, 'c'), style: { fontSize: 20 } },
            ],
            { ...defaultTextStyle(), fontSize: 33 },
        );
        const theme: TextStyle = { ...defaultTextStyle(), bold: true };
        let stack: UndoStack<EditorDoc> = emptyStack();
        const next = applyThemeAll(doc, theme);
        stack = push(stack, { label: 'apply theme to all', before: doc, after: next });

        expect(next.baseStyle).toEqual(theme);
        expect(next.cues.map((entry) => entry.style)).toEqual([undefined, undefined, undefined]);

        // One snapshot entry restores the whole batch: theme and cue overrides.
        const result = undo(stack, next);
        expect(result).not.toBeNull();
        expect(result!.state).toEqual(doc);
    });
});
