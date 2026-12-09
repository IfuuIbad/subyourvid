// TypeScript mirror of src/support/timeline.rs (EDL domain). Contract parity:
// same operations, same validation, same error messages. Frames are integer
// source indices: sourceIn inclusive, sourceOut exclusive.

export interface Segment {
    id: number;
    sourceIn: number;
    sourceOut: number;
}

export type Edge = 'in' | 'out';

export interface Timeline {
    segments: Segment[];
    /** Monotonic id counter mirroring the Rust side's internal state. */
    nextId: number;
}

export function defaultFrom(durationFrames: number): Timeline {
    return fromSegments([{ id: 1, sourceIn: 0, sourceOut: durationFrames }]);
}

export function fromSegments(segments: Segment[]): Timeline {
    validate(segments);
    const maxId = segments.reduce((max, segment) => Math.max(max, segment.id), 0);
    return { segments: segments.map((segment) => ({ ...segment })), nextId: maxId + 1 };
}

export function totalFrames(timeline: Timeline): number {
    return timeline.segments.reduce((total, segment) => total + duration(segment), 0);
}

/** Map an output frame to the source frame that plays there. */
export function outputToSource(timeline: Timeline, frame: number): number {
    const [index, offset] = locateOutput(timeline, frame);
    return timeline.segments[index].sourceIn + offset;
}

/** Split the segment playing at outputFrame into two; returns [leftId, rightId]. */
export function splitAt(timeline: Timeline, outputFrame: number): [number, number] {
    const [index, offset] = locateOutput(timeline, outputFrame);
    const segment = timeline.segments[index];
    if (offset === 0) {
        throw new Error(`output frame ${outputFrame} must lie strictly inside a segment`);
    }
    const sourceSplit = segment.sourceIn + offset;
    const rightId = timeline.nextId++;
    const right: Segment = {
        id: rightId,
        sourceIn: sourceSplit,
        sourceOut: segment.sourceOut,
    };
    timeline.segments[index].sourceOut = sourceSplit;
    timeline.segments.splice(index + 1, 0, right);
    return [segment.id, rightId];
}

export function deleteSegment(timeline: Timeline, id: number): Segment {
    const index = indexOf(timeline, id);
    if (timeline.segments.length === 1) {
        throw new Error('a timeline needs at least one segment');
    }
    return timeline.segments.splice(index, 1)[0];
}

/** Move one edge of a segment to newFrame, keeping it non-empty and overlap-free. */
export function trimEdge(timeline: Timeline, id: number, edge: Edge, newFrame: number): void {
    const index = indexOf(timeline, id);
    const segment = timeline.segments[index];
    const crossesEdge = edge === 'in' ? newFrame < 0 || newFrame >= segment.sourceOut : newFrame <= segment.sourceIn;
    if (crossesEdge) {
        throw new Error(
            `invalid trim edge frame ${newFrame} for segment ${id}: must stay at or above frame 0 and keep the segment non-empty`,
        );
    }
    const trimmed: Segment = edge === 'in' ? { ...segment, sourceIn: newFrame } : { ...segment, sourceOut: newFrame };
    for (const other of timeline.segments) {
        if (other.id !== id && rangesOverlap(trimmed, other)) {
            const [first, second] = [trimmed.id, other.id].sort((a, b) => a - b);
            throw new Error(`segment source ranges of ${first} and ${second} overlap`);
        }
    }
    timeline.segments[index] = trimmed;
}

/** Move a segment to position newPos in the output order (0-based). */
export function reorder(timeline: Timeline, id: number, newPos: number): void {
    const index = indexOf(timeline, id);
    if (newPos >= timeline.segments.length) {
        throw new Error(`position ${newPos} is outside the segment list of length ${timeline.segments.length}`);
    }
    const [segment] = timeline.segments.splice(index, 1);
    timeline.segments.splice(newPos, 0, segment);
}

function duration(segment: Segment): number {
    return segment.sourceOut - segment.sourceIn;
}

function validate(segments: Segment[]): void {
    if (segments.length === 0) {
        throw new Error('a timeline needs at least one segment');
    }
    for (const segment of segments) {
        if (segment.sourceIn < 0 || segment.sourceIn >= segment.sourceOut) {
            throw new Error(
                `invalid segment ${segment.id}: source_in ${segment.sourceIn} must be >= 0 and < source_out ${segment.sourceOut}`,
            );
        }
    }
    const ids = segments.map((segment) => segment.id).sort((a, b) => a - b);
    for (let i = 1; i < ids.length; i++) {
        if (ids[i - 1] === ids[i]) {
            throw new Error(`duplicate segment id ${ids[i]}`);
        }
    }
    const bySource = [...segments].sort((a, b) => a.sourceIn - b.sourceIn || a.sourceOut - b.sourceOut);
    for (let i = 1; i < bySource.length; i++) {
        if (rangesOverlap(bySource[i - 1], bySource[i])) {
            const [first, second] = [bySource[i - 1].id, bySource[i].id].sort((a, b) => a - b);
            throw new Error(`segment source ranges of ${first} and ${second} overlap`);
        }
    }
}

function locateOutput(timeline: Timeline, frame: number): [number, number] {
    if (frame < 0) {
        throw new Error(`output frame ${frame} lies outside the timeline`);
    }
    let outputStart = 0;
    for (const [index, segment] of timeline.segments.entries()) {
        const outputEnd = outputStart + duration(segment);
        if (frame < outputEnd) {
            return [index, frame - outputStart];
        }
        outputStart = outputEnd;
    }
    throw new Error(`output frame ${frame} lies outside the timeline`);
}

function indexOf(timeline: Timeline, id: number): number {
    const index = timeline.segments.findIndex((segment) => segment.id === id);
    if (index === -1) {
        throw new Error(`segment ${id} not found`);
    }
    return index;
}

function rangesOverlap(a: Segment, b: Segment): boolean {
    return a.sourceIn < b.sourceOut && b.sourceIn < a.sourceOut;
}
