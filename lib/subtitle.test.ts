import { describe, expect, it } from 'vitest';

import {
    type Cue,
    type SubtitleDoc,
    addCue,
    contains,
    cueAt,
    cueById,
    cutRange,
    duration,
    fromJson,
    mergeWithNext,
    moveCue,
    newDoc,
    overlaps,
    removeCue,
    setStyle,
    setTiming,
    shiftAll,
    splitCue,
    splitText,
    toJson,
    totalSpan,
    updateText,
} from './subtitle';
import { makeFps } from './time';

function cue(id: number, startFrame: number, endFrame: number, text: string): Cue {
    return { id, startFrame, endFrame, text };
}

/** Mirrors the Rust tests' `document()` fixture: empty doc at integer 30 fps. */
function document(): SubtitleDoc {
    return newDoc(makeFps(30, 1) ?? { numerator: 30, denominator: 1 });
}

describe('cutRange parity with SubtitleDocument::cut_range', () => {
    it('cut in the middle reconciles cues', () => {
        const cues = [
            cue(1, 0, 50, 'before'),
            cue(2, 60, 120, 'left edge'),
            cue(3, 80, 240, 'straddle'),
            cue(4, 110, 180, 'inside'),
            cue(5, 150, 260, 'right edge'),
            cue(6, 250, 300, 'after'),
        ];

        const kept = cutRange(cues, 100, 200);

        expect(kept.map((c) => [c.startFrame, c.endFrame])).toEqual([
            [0, 50],
            [60, 100],
            [80, 140],
            [100, 160],
            [150, 200],
        ]);
        expect(kept.map((c) => c.text)).toEqual(['before', 'left edge', 'straddle', 'right edge', 'after']);
    });

    it('cut at the start edge', () => {
        const cues = [cue(1, 0, 30, 'inside'), cue(2, 30, 80, 'spans right edge'), cue(3, 50, 100, 'at boundary')];
        const kept = cutRange(cues, 0, 50);

        expect(kept.map((c) => [c.startFrame, c.endFrame])).toEqual([
            [0, 30],
            [0, 50],
        ]);
    });

    it('cut at the end edge', () => {
        const cues = [
            cue(1, 0, 50, 'ends at cut start'),
            cue(2, 60, 90, 'inside'),
            cue(3, 80, 120, 'spans right edge'),
            cue(4, 100, 150, 'starts at cut end'),
        ];
        const kept = cutRange(cues, 50, 100);

        expect(kept.map((c) => [c.startFrame, c.endFrame])).toEqual([
            [0, 50],
            [50, 70],
            [50, 100],
        ]);
    });

    it('cut can empty the cue list', () => {
        expect(cutRange([cue(1, 20, 80, 'only')], 0, 100)).toEqual([]);
        expect(cutRange([cue(1, 0, 30, 'exact')], 0, 30)).toEqual([]);
    });

    it('cut rejects invalid ranges', () => {
        const cues = [cue(1, 0, 30, 'kept')];
        expect(() => cutRange(cues, 30, 30)).toThrow('invalid cue timing: start 30 must be >= 0 and < end 30');
        expect(() => cutRange(cues, 50, 20)).toThrow('invalid cue timing: start 50 must be >= 0 and < end 20');
        expect(() => cutRange(cues, -10, 30)).toThrow('invalid cue timing: start -10 must be >= 0 and < end 30');
    });
});

// Fixtures below mirror the #[cfg(test)] cases in src/support/subtitle/document.rs
// one-for-one (same inputs, same assertions) so drift is caught on either side.
describe('cue op parity with SubtitleDocument mutators', () => {
    it('addCue assigns ids and stays sorted', () => {
        const doc = document();

        const second = addCue(doc, 90, 150, 'second');
        const first = addCue(doc, 0, 60, 'first');
        const middle = addCue(doc, 60, 90, 'middle');

        expect([first, middle, second]).toEqual([2, 3, 1]);
        expect(doc.cues.map((c) => c.text)).toEqual(['first', 'middle', 'second']);
    });

    it('rejects invalid timing', () => {
        const doc = document();

        expect(() => addCue(doc, -5, 30, 'bad')).toThrow('invalid cue timing: start -5 must be >= 0 and < end 30');
        expect(() => addCue(doc, 30, 30, 'bad')).toThrow('invalid cue timing: start 30 must be >= 0 and < end 30');
        expect(() => addCue(doc, 90, 60, 'bad')).toThrow('invalid cue timing: start 90 must be >= 0 and < end 60');
        expect(doc.cues).toEqual([]);
    });

    it('unknown cue ids error', () => {
        const doc = document();
        addCue(doc, 0, 30, 'hello');

        expect(() => removeCue(doc, 99)).toThrow('cue 99 not found');
        expect(() => updateText(doc, 99, 'x')).toThrow('cue 99 not found');
        expect(() => setTiming(doc, 99, 0, 30)).toThrow('cue 99 not found');
        expect(() => moveCue(doc, 99, 0)).toThrow('cue 99 not found');
        expect(() => splitCue(doc, 99, 10)).toThrow('cue 99 not found');
        expect(() => mergeWithNext(doc, 99)).toThrow('cue 99 not found');
    });

    it('updateText and remove', () => {
        const doc = document();
        const id = addCue(doc, 0, 30, 'hi');

        updateText(doc, id, 'hello world');
        expect(cueById(doc, id)?.text).toBe('hello world');

        const removed = removeCue(doc, id);
        expect(removed.text).toBe('hello world');
        expect(doc.cues).toEqual([]);
    });

    it('setTiming reorders when needed', () => {
        const doc = document();
        const first = addCue(doc, 0, 30, 'a');
        const second = addCue(doc, 60, 90, 'b');

        setTiming(doc, second, 0, 30);
        setTiming(doc, first, 60, 90);

        expect(doc.cues[0].id).toBe(second);
        expect(doc.cues[1].id).toBe(first);
    });

    it('moveCue preserves duration', () => {
        const doc = document();
        const id = addCue(doc, 60, 120, 'hello');

        moveCue(doc, id, 150);
        const moved = cueById(doc, id);
        expect([moved?.startFrame, moved?.endFrame]).toEqual([150, 210]);
        expect(duration(moved as Cue)).toBe(60);

        expect(() => moveCue(doc, id, -10)).toThrow('invalid cue timing: start -10 must be >= 0 and < end 50');
    });

    it('splitCue divides time and text at word boundary', () => {
        const doc = document();
        const id = addCue(doc, 0, 60, 'hello brave new world');

        const [left, right] = splitCue(doc, id, 30);

        expect(left).toBe(id);
        expect(right).not.toBe(id);
        const leftCue = cueById(doc, left);
        const rightCue = cueById(doc, right);
        expect([leftCue?.startFrame, leftCue?.endFrame]).toEqual([0, 30]);
        expect([rightCue?.startFrame, rightCue?.endFrame]).toEqual([30, 60]);
        expect(leftCue?.text).toBe('hello brave');
        expect(rightCue?.text).toBe('new world');
    });

    it('splitCue rejects frames outside the cue', () => {
        const doc = document();
        const id = addCue(doc, 30, 60, 'x');

        expect(() => splitCue(doc, id, 30)).toThrow('frame 30 must lie strictly inside the cue');
        expect(() => splitCue(doc, id, 60)).toThrow('frame 60 must lie strictly inside the cue');
        expect(() => splitCue(doc, id, 10)).toThrow('frame 10 must lie strictly inside the cue');
        expect(doc.cues).toHaveLength(1);
    });

    it('splitCue on a single word duplicates text', () => {
        const doc = document();
        const id = addCue(doc, 0, 30, 'subtitle');

        const [, right] = splitCue(doc, id, 15);

        expect(cueById(doc, id)?.text).toBe('subtitle');
        expect(cueById(doc, right)?.text).toBe('subtitle');
    });

    it('splitCue on empty text stays empty', () => {
        const doc = document();
        const id = addCue(doc, 0, 30, '');

        const [, right] = splitCue(doc, id, 15);

        expect(cueById(doc, id)?.text).toBe('');
        expect(cueById(doc, right)?.text).toBe('');
    });

    it('mergeWithNext joins timing, text and style', () => {
        const doc = document();
        const first = addCue(doc, 0, 30, 'hello');
        const second = addCue(doc, 30, 60, 'world');
        setStyle(doc, second, { fontSize: 64 });

        mergeWithNext(doc, first);

        expect(doc.cues).toHaveLength(1);
        const merged = cueById(doc, first);
        expect([merged?.startFrame, merged?.endFrame]).toEqual([0, 60]);
        expect(merged?.text).toBe('hello world');
        expect(merged?.style?.fontSize).toBe(64);
    });

    it('mergeWithNext with missing next errors', () => {
        const doc = document();
        const only = addCue(doc, 0, 30, 'solo');
        const other = addCue(doc, 60, 90, 'other');

        expect(() => mergeWithNext(doc, other)).toThrow(`no cue after cue ${other} to merge with`);
        expect(() => mergeWithNext(doc, only)).not.toThrow();
        expect(doc.cues).toHaveLength(1);
    });

    it('mergeWithNext handles empty sides', () => {
        const doc = document();
        const first = addCue(doc, 0, 30, '');
        addCue(doc, 30, 60, 'world');

        mergeWithNext(doc, first);

        expect(cueById(doc, first)?.text).toBe('world');
    });

    it('shiftAll moves everything and rejects negative crossing', () => {
        const doc = document();
        addCue(doc, 60, 90, 'a');
        addCue(doc, 120, 150, 'b');

        shiftAll(doc, 30);
        expect(totalSpan(doc)).toEqual([90, 180]);

        shiftAll(doc, -90);
        expect(totalSpan(doc)).toEqual([0, 90]);

        expect(() => shiftAll(doc, -1)).toThrow('shifting by -1 would move a cue before frame 0');
        expect(totalSpan(doc)).toEqual([0, 90]);
    });

    it('overlaps reports intersecting pairs only', () => {
        const doc = document();
        addCue(doc, 0, 45, 'a');
        addCue(doc, 30, 75, 'b');
        addCue(doc, 75, 100, 'c');
        addCue(doc, 90, 120, 'd');

        const found = overlaps(doc).sort((left, right) => left[0] - right[0]);

        expect(found).toEqual([
            [1, 2],
            [3, 4],
        ]);
    });

    it('adjacent cues do not overlap', () => {
        const doc = document();
        const first = addCue(doc, 0, 30, 'a');
        const second = addCue(doc, 30, 60, 'b');

        expect(overlaps(doc)).toEqual([]);
        expect(contains(cueById(doc, first) as Cue, 29)).toBe(true);
        expect(contains(cueById(doc, first) as Cue, 30)).toBe(false);
        expect(contains(cueById(doc, second) as Cue, 30)).toBe(true);
    });

    it('cueAt finds the playing cue and none for gaps', () => {
        const doc = document();
        addCue(doc, 0, 30, 'a');
        addCue(doc, 60, 90, 'b');

        expect(cueAt(doc, 10)?.text).toBe('a');
        expect(cueAt(doc, 75)?.text).toBe('b');
        expect(cueAt(doc, 45)).toBeUndefined();
        expect(cueAt(doc, -1)).toBeUndefined();
    });

    it('ids never collide after removals', () => {
        const doc = document();
        const first = addCue(doc, 0, 30, 'a');
        addCue(doc, 60, 90, 'b');
        removeCue(doc, first);

        const third = addCue(doc, 120, 150, 'c');

        expect(third).not.toBe(first);
        expect(doc.cues).toHaveLength(2);
    });

    it('text split prefers a boundary near the target', () => {
        expect(splitText('one two three four', 0.0)).toEqual(['one', 'two three four']);
        expect(splitText('one two three four', 1.0)).toEqual(['one two three', 'four']);
        expect(splitText('  padded  text  ', 0.5)).toEqual(['padded', 'text']);
        expect(splitText('', 0.5)).toEqual(['', '']);
    });

    it('fromJson/toJson roundtrip keeps cues and never reuses ids', () => {
        const doc = fromJson({
            version: 1,
            fps: { numerator: 30, denominator: 1 },
            cues: [cue(7, 0, 30, 'kept')],
        });

        expect(toJson(doc)).toEqual({
            version: 1,
            fps: { numerator: 30, denominator: 1 },
            cues: [cue(7, 0, 30, 'kept')],
        });
        const added = addCue(doc, 60, 90, 'fresh');
        expect(added).toBe(8);
    });

    it('fromJson/toJson roundtrips base and cue styles (color, size, fade, glow)', () => {
        const wire = {
            version: 1,
            fps: { numerator: 30, denominator: 1 },
            baseStyle: {
                fontFamily: 'Impact',
                fontSize: 54,
                bold: true,
                italic: false,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
                outlineWidth: 3,
                alignment: 'TopCenter' as const,
                marginV: 80,
                effects: [{ type: 'glow' as const, strength: 1.5 }],
                inTransition: { kind: 'fade' as const, durationFrames: 5 },
                outTransition: { kind: 'none' as const, durationFrames: 5 },
                scale: 1,
                rotation: 0,
                opacity: 1,
            },
            cues: [
                {
                    ...cue(1, 0, 30, 'styled'),
                    style: {
                        fontSize: 64,
                        primaryColor: { red: 255, green: 0, blue: 0, alpha: 255 },
                        effects: [
                            { type: 'fadeIn' as const, ms: 200 },
                            { type: 'fadeOut' as const, ms: 350 },
                        ],
                        inTransition: { kind: 'typewriter' as const, durationFrames: 6 },
                    },
                },
            ],
        };
        const doc = fromJson(wire);
        expect(toJson(doc)).toEqual(wire);

        setStyle(doc, 1, { fontSize: 72 });
        expect(toJson(doc).cues[0].style).toEqual({ fontSize: 72 });
        setStyle(doc, 1, {});
        expect(toJson(doc).cues[0].style).toBeUndefined();
    });
});
