// Cue interaction math for the editor UI: insert-before/after timing and the
// cue-drag frame resolution (snap vs Shift-free). Pure functions so the timing
// and snap rules are unit-testable; the doc ops stay in lib/subtitle.ts.
import { snapSourceFrame } from '../../../lib/editor-doc';
import type { Cue } from '../../../lib/subtitle';

export type InsertSide = 'before' | 'after';

/** Default length for a cue inserted at the playhead (matches Add cue). */
export const DEFAULT_INSERT_FRAMES = 30;

/**
 * Timing for a new cue inserted next to `selectedId`: adjacent to the selected
 * cue with the cue's own duration (clamped to a one-frame minimum at 0), or a
 * default-length cue at the playhead when nothing is selected.
 */
export function insertCueTiming(
    cues: Cue[],
    side: InsertSide,
    selectedId: number | null,
    playheadFrame: number,
): { startFrame: number; endFrame: number } {
    const selected = selectedId === null ? undefined : cues.find((cue) => cue.id === selectedId);
    if (!selected) {
        const start = Math.max(0, playheadFrame);
        return { startFrame: start, endFrame: start + DEFAULT_INSERT_FRAMES };
    }
    const length = Math.max(1, selected.endFrame - selected.startFrame);
    if (side === 'after') return { startFrame: selected.endFrame, endFrame: selected.endFrame + length };
    const end = selected.startFrame;
    const start = Math.max(0, end - length);
    return { startFrame: start, endFrame: Math.max(start + 1, end) };
}

export interface DragSnapOptions {
    /** Global snap toggle (neighbor-edge snapping). */
    snap: boolean;
    /** Shift held: free drag — no edge snap, frame-grid rounding only. */
    free: boolean;
    pxPerFrame: number;
    snapPx: number;
}

/** Resolve a dragged cue's raw frame: integer frames always; edge snap only when snapping is on and Shift is not held. */
export function dragFrame(raw: number, edges: number[], options: DragSnapOptions): number {
    const useEdges = options.snap && !options.free ? edges : [];
    const threshold = useEdges.length > 0 ? options.snapPx / options.pxPerFrame : 0;
    return snapSourceFrame(raw, useEdges, threshold);
}

export interface CueMoveResult {
    startFrame: number;
    endFrame: number;
    speakerId: number | undefined;
}

/**
 * What a cue-move drop commits: new timing from the horizontal drag, and a
 * new speaker only when the drop row differs from the row the cue started
 * in. A pure vertical drag (no horizontal delta) must leave timing
 * untouched, and a pure horizontal drag must leave the speaker untouched.
 * Returns null when neither changed (a click with no real drag).
 */
export function cueMoveResult(
    start: { startFrame: number; endFrame: number },
    preview: { startFrame: number; endFrame: number },
    originalSpeakerId: number | undefined,
    originRowId: number | null,
    dropRowId: number | null,
): CueMoveResult | null {
    const timingChanged = preview.startFrame !== start.startFrame || preview.endFrame !== start.endFrame;
    const rowChanged = dropRowId !== originRowId;
    if (!timingChanged && !rowChanged) return null;
    return {
        startFrame: preview.startFrame,
        endFrame: preview.endFrame,
        speakerId: rowChanged ? (dropRowId ?? undefined) : originalSpeakerId,
    };
}
