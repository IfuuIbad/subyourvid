// Undo/redo stack shared by every editor operation (segment ops now, cue ops
// later). Snapshot entries, not inverse commands: cue reconciliation (cutRange)
// has no simple inverse, and documents are small.

export interface UndoEntry<S> {
    label: string;
    before: S;
    after: S;
    /** Coalescing timestamp (ms); stamped by push/pushCoalesced. */
    at?: number;
}

export interface UndoStack<S> {
    past: UndoEntry<S>[];
    future: UndoEntry<S>[];
}

export function emptyStack<S>(): UndoStack<S> {
    return { past: [], future: [] };
}

/** Push a completed op; the redo branch is discarded like in any editor. */
export function push<S>(stack: UndoStack<S>, entry: UndoEntry<S>): UndoStack<S> {
    return { past: [...stack.past, { ...entry, at: entry.at ?? Date.now() }], future: [] };
}

/**
 * Push with coalescing: consecutive entries sharing a label (the coalesce key,
 * e.g. `text:3`) merge into one undo step inside `windowMs`, so rapid text
 * keystrokes undo as a single edit. Any other op in between lands on top and
 * ends the run.
 */
export function pushCoalesced<S>(
    stack: UndoStack<S>,
    entry: UndoEntry<S>,
    windowMs = 700,
    now = Date.now(),
): UndoStack<S> {
    const top = stack.past[stack.past.length - 1];
    if (top && top.label === entry.label && top.at !== undefined && now - top.at < windowMs) {
        return { past: [...stack.past.slice(0, -1), { ...top, after: entry.after, at: now }], future: [] };
    }
    return push(stack, { ...entry, at: now });
}

export function undo<S>(stack: UndoStack<S>, current: S): { stack: UndoStack<S>; state: S } | null {
    const entry = stack.past[stack.past.length - 1];
    if (!entry) return null;
    return {
        stack: { past: stack.past.slice(0, -1), future: [...stack.future, { ...entry, after: current }] },
        state: entry.before,
    };
}

export function redo<S>(stack: UndoStack<S>, current: S): { stack: UndoStack<S>; state: S } | null {
    const entry = stack.future[stack.future.length - 1];
    if (!entry) return null;
    return {
        stack: { past: [...stack.past, { ...entry, before: current }], future: stack.future.slice(0, -1) },
        state: entry.after,
    };
}
