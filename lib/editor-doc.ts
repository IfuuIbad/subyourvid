// Editing operations on the project document: the EDL timeline plus the
// subtitle cues. Layers on the Rust-parity mirrors `timeline.ts` and
// `subtitle.ts`. Cue times are output-space stamps (the "stamped semantic").
// Reconciliation rule for every segment op: output frames the op removes fire
// `cutRange` over exactly that range, output frames it adds shift later cues
// right, and reorder never touches cues (text follows its position on screen,
// not source time).

import { type Cue, type Speaker, cutRange } from './subtitle';
import { defaultTextStyle, type TextStyle } from './style';
import { type Edge, type Timeline, defaultFrom, deleteSegment, reorder, splitAt, trimEdge } from './timeline';

export interface EditorDoc {
    timeline: Timeline;
    cues: Cue[];
    /** Base (theme) style; lives on the doc so undo snapshots cover theme batches. */
    baseStyle: TextStyle;
    /** Document-level speaker rows; absent = the legacy single cue track. */
    speakers?: Speaker[];
}

export interface OutputRange {
    start: number;
    end: number;
}

export function createDoc(
    durationFrames: number,
    cues: Cue[] = [],
    baseStyle: TextStyle = defaultTextStyle(),
    speakers?: Speaker[],
): EditorDoc {
    return {
        timeline: defaultFrom(durationFrames),
        cues: cues.map((cue) => ({ ...cue })),
        baseStyle: { ...baseStyle },
        speakers: speakers?.map((speaker) => ({ ...speaker })),
    };
}

/**
 * Apply a theme to every cue at once: the base style takes the theme and every
 * per-cue override is cleared (the confirm dialog warns about this). One undo
 * entry over the returned doc restores the whole batch.
 */
export function applyThemeAll(doc: EditorDoc, theme: TextStyle): EditorDoc {
    const next = cloneDoc(doc);
    next.baseStyle = { ...next.baseStyle, ...theme };
    next.cues = next.cues.map((cue) => (cue.style ? { ...cue, style: undefined } : cue));
    return next;
}

/** Output range [start, end) the segment currently occupies. */
export function outputRangeOf(timeline: Timeline, id: number): OutputRange {
    let start = 0;
    for (const segment of timeline.segments) {
        const end = start + (segment.sourceOut - segment.sourceIn);
        if (segment.id === id) return { start, end };
        start = end;
    }
    throw new Error(`segment ${id} not found`);
}

/** Split the segment playing at outputFrame in two. Output space is unchanged, so cues stay put. */
export function splitSegment(doc: EditorDoc, outputFrame: number): EditorDoc {
    const next = cloneDoc(doc);
    splitAt(next.timeline, outputFrame);
    return next;
}

/** Delete a segment; its output range is cut from the cue timeline. */
export function removeSegment(doc: EditorDoc, id: number): EditorDoc {
    const next = cloneDoc(doc);
    const range = outputRangeOf(next.timeline, id);
    deleteSegment(next.timeline, id);
    next.cues = cutRange(next.cues, range.start, range.end);
    return next;
}

/** Reorder = stamped semantic: output order changes, cue times stay put. */
export function moveSegment(doc: EditorDoc, id: number, newPos: number): EditorDoc {
    const next = cloneDoc(doc);
    reorder(next.timeline, id, newPos);
    return next;
}

export function trimSegment(doc: EditorDoc, id: number, edge: Edge, newSourceFrame: number): EditorDoc {
    const next = cloneDoc(doc);
    const segment = next.timeline.segments.find((candidate) => candidate.id === id);
    if (!segment) {
        throw new Error(`segment ${id} not found`);
    }
    const range = outputRangeOf(next.timeline, id);
    const delta = newSourceFrame - (edge === 'in' ? segment.sourceIn : segment.sourceOut);
    trimEdge(next.timeline, id, edge, newSourceFrame);
    if (edge === 'in') {
        // The trimmed footage sat at the head of the segment's output span.
        if (delta > 0) next.cues = cutRange(next.cues, range.start, range.start + delta);
        else if (delta < 0) next.cues = insertFrames(next.cues, range.start, -delta);
    } else {
        // The trimmed footage sat at the tail of the segment's output span.
        if (delta < 0) next.cues = cutRange(next.cues, range.end + delta, range.end);
        else if (delta > 0) next.cues = insertFrames(next.cues, range.end, delta);
    }
    return next;
}

/** Snap a raw source-frame candidate: a neighbor edge within threshold wins, else the frame grid. */
export function snapSourceFrame(raw: number, edges: number[], threshold: number): number {
    let best: number | null = null;
    for (const edge of edges) {
        if (Math.abs(edge - raw) <= threshold && (best === null || Math.abs(edge - raw) < Math.abs(best - raw))) {
            best = edge;
        }
    }
    return best ?? Math.round(raw);
}

/**
 * Inverse of cutRange for an insert: [at, at + length) is new footage, so cues
 * at or after it shift right and a cue straddling it stretches over the seam
 * (mirror of the cut straddle rule — one cue stays one cue).
 */
function insertFrames(cues: Cue[], at: number, length: number): Cue[] {
    return cues.map((cue) => {
        if (cue.endFrame <= at) return { ...cue };
        if (cue.startFrame >= at)
            return { ...cue, startFrame: cue.startFrame + length, endFrame: cue.endFrame + length };
        return { ...cue, endFrame: cue.endFrame + length };
    });
}

function cloneDoc(doc: EditorDoc): EditorDoc {
    return {
        timeline: {
            segments: doc.timeline.segments.map((segment) => ({ ...segment })),
            nextId: doc.timeline.nextId,
        },
        cues: doc.cues.map((cue) => ({ ...cue })),
        baseStyle: { ...doc.baseStyle },
        speakers: doc.speakers?.map((speaker) => ({ ...speaker })),
    };
}
