// TypeScript mirror of the cue-side domain in src/support/subtitle/document.rs.
// Contract parity: same operations, same validation, same error messages.
// Frames are integer output indices: startFrame inclusive, endFrame exclusive.
// Ops mutate a SubtitleDoc draft in place (the timeline.ts pattern); the Rust
// side re-validates the whole document on save and stays authoritative.

import type { AvatarDisplayMode } from './avatar';
import { type CueStyle, type TextStyle, isCueStyleEmpty } from './style';
import type { CuePlacement, Position } from './style';
import { toSeconds, type Fps } from './time';

export interface Cue {
    id: number;
    startFrame: number;
    endFrame: number;
    text: string;
    /** Per-cue style override; mirrors the Rust Cue's optional style. */
    style?: CueStyle;
    /** Owning speaker row; absent = unassigned. Mirrors Rust `speaker_id`. */
    speakerId?: number;
    /** Auto-detected label awaiting confirmation; a manual assign clears it. */
    speakerSuggested?: boolean;
    /** Screen placement; absent = the theme's own alignment. */
    placement?: CuePlacement;
}

/** Document-level speaker row; mirrors the Rust `Speaker`. */
export interface Speaker {
    id: number;
    name: string;
    /** Timeline row/bar color as `#rrggbb` or `#rrggbbaa`. */
    color: string;
    /** Per-speaker style bundle written through to its cues (per-cue wins). */
    theme?: CueStyle;
    /** Uploaded PNG/WebP avatar image path, served via the project's avatar route. */
    avatarPath?: string;
    /** Ratio of frame width/height (0-1); absent = `avatar.defaultAvatarPosition`. */
    avatarPosition?: Position;
    /** Ratio of frame height (0-1); absent = `avatar.DEFAULT_AVATAR_SIZE`. */
    avatarSize?: number;
    /** What shows in the video for this speaker; absent = no overlay at all. */
    displayMode?: AvatarDisplayMode;
}

export interface SubtitleDoc {
    version: number;
    fps: Fps;
    /** Base style for cues without an override; mirrors the Rust document field. */
    baseStyle?: TextStyle;
    /** 2..8 speaker rows; absent = the legacy single cue track. */
    speakers?: Speaker[];
    cues: Cue[];
    /** Monotonic id counter mirroring the Rust side's internal state. */
    nextId: number;
}

/** Shape the subtitle API stores; `nextId` is internal state and never sent. */
export interface WireDoc {
    version: number;
    fps: Fps;
    baseStyle?: TextStyle;
    speakers?: Speaker[];
    cues: Cue[];
}

export const DOCUMENT_VERSION = 1;

export function newDoc(fps: Fps): SubtitleDoc {
    return { version: DOCUMENT_VERSION, fps, cues: [], nextId: 1 };
}

export function fromJson(document: WireDoc): SubtitleDoc {
    return {
        version: document.version,
        fps: { ...document.fps },
        baseStyle: document.baseStyle,
        speakers: document.speakers?.map((speaker) => ({ ...speaker })),
        cues: document.cues.map((cue) => ({ ...cue })),
        nextId: 1,
    };
}

export function toJson(doc: SubtitleDoc): WireDoc {
    return {
        version: doc.version,
        fps: doc.fps,
        baseStyle: doc.baseStyle,
        speakers: doc.speakers,
        cues: doc.cues,
    };
}

export function cloneDoc(doc: SubtitleDoc): SubtitleDoc {
    return {
        version: doc.version,
        fps: { ...doc.fps },
        baseStyle: doc.baseStyle,
        speakers: doc.speakers?.map((speaker) => ({ ...speaker })),
        cues: doc.cues.map((cue) => ({ ...cue })),
        nextId: doc.nextId,
    };
}

export function addCue(doc: SubtitleDoc, startFrame: number, endFrame: number, text: string): number {
    validateTiming(startFrame, endFrame);
    const id = takeNextId(doc);
    insertSorted(doc, { id, startFrame, endFrame, text });
    return id;
}

export function removeCue(doc: SubtitleDoc, id: number): Cue {
    const index = indexOf(doc, id);
    return doc.cues.splice(index, 1)[0];
}

export function cueById(doc: CueList, id: number): Cue | undefined {
    return doc.cues.find((cue) => cue.id === id);
}

export function updateText(doc: SubtitleDoc, id: number, text: string): void {
    findCueOrThrow(doc, id).text = text;
}

export function setStyle(doc: SubtitleDoc, id: number, style: CueStyle | undefined): void {
    findCueOrThrow(doc, id).style = isCueStyleEmpty(style) ? undefined : style;
}

export function setTiming(doc: SubtitleDoc, id: number, startFrame: number, endFrame: number): void {
    validateTiming(startFrame, endFrame);
    const cue = findCueOrThrow(doc, id);
    cue.startFrame = startFrame;
    cue.endFrame = endFrame;
    sortCues(doc);
}

/** Drag a cue to a new position while preserving its duration. */
export function moveCue(doc: SubtitleDoc, id: number, newStart: number): void {
    const cue = findCueOrThrow(doc, id);
    const length = duration(cue);
    validateTiming(newStart, newStart + length);
    cue.startFrame = newStart;
    cue.endFrame = newStart + length;
    sortCues(doc);
}

/**
 * Split a cue at `atFrame`, dividing its text at the nearest word boundary
 * proportional to time. Returns [leftId, rightId]; the left half keeps the
 * original id.
 */
export function splitCue(doc: SubtitleDoc, id: number, atFrame: number): [number, number] {
    const index = indexOf(doc, id);
    const original = { ...doc.cues[index] };
    if (atFrame <= original.startFrame || atFrame >= original.endFrame) {
        throw new Error(`frame ${atFrame} must lie strictly inside the cue`);
    }
    const ratio = (atFrame - original.startFrame) / duration(original);
    const [leftText, rightText] = splitText(original.text, ratio);
    const rightId = takeNextId(doc);
    doc.cues[index].endFrame = atFrame;
    doc.cues[index].text = leftText;
    insertSorted(doc, {
        id: rightId,
        startFrame: atFrame,
        endFrame: original.endFrame,
        text: rightText,
        style: original.style,
        speakerId: original.speakerId,
        speakerSuggested: original.speakerSuggested,
        placement: original.placement,
    });
    return [id, rightId];
}

/** Merge a cue with the next one in playback order. */
export function mergeWithNext(doc: SubtitleDoc, id: number): void {
    const index = indexOf(doc, id);
    if (index + 1 >= doc.cues.length) {
        throw new Error(`no cue after cue ${id} to merge with`);
    }
    const next = doc.cues.splice(index + 1, 1)[0];
    const cue = doc.cues[index];
    cue.endFrame = next.endFrame;
    cue.text = joinText(cue.text, next.text);
    if (cue.style === undefined) cue.style = next.style;
}

/** Shift every cue by a frame delta (negative moves earlier). */
export function shiftAll(doc: SubtitleDoc, delta: number): void {
    if (delta < 0 && doc.cues.some((cue) => cue.startFrame + delta < 0)) {
        throw new Error(`shifting by ${delta} would move a cue before frame 0`);
    }
    for (const cue of doc.cues) {
        cue.startFrame += delta;
        cue.endFrame += delta;
    }
    sortCues(doc);
}

/**
 * Cut the output range [start, end) out of the timeline: cues inside the cut
 * drop away, overlapping cues clamp to the remaining bounds, and cues after
 * the cut shift left by its length. Returns a new cue list.
 */
export function cutRange(cues: Cue[], start: number, end: number): Cue[] {
    if (start < 0 || start >= end) {
        throw new Error(`invalid cue timing: start ${start} must be >= 0 and < end ${end}`);
    }
    const cut = end - start;
    if (cues.some((cue) => cue.startFrame >= end && cue.startFrame - cut < 0)) {
        throw new Error(`shifting by ${-cut} would move a cue before frame 0`);
    }
    const kept: Cue[] = [];
    for (const cue of cues) {
        if (cue.endFrame <= start) {
            kept.push({ ...cue });
        } else if (cue.startFrame >= end) {
            kept.push({
                ...cue,
                startFrame: cue.startFrame - cut,
                endFrame: cue.endFrame - cut,
            });
        } else if (cue.startFrame >= start && cue.endFrame <= end) {
            continue;
        } else if (cue.startFrame < start) {
            kept.push({ ...cue, endFrame: Math.max(cue.endFrame - cut, start) });
        } else {
            kept.push({ ...cue, startFrame: start, endFrame: cue.endFrame - cut });
        }
    }
    kept.sort((a, b) => a.startFrame - b.startFrame || a.id - b.id);
    return kept;
}

/** Pairs of cue ids whose ranges overlap (end is exclusive). */
export function overlaps(doc: CueList): Array<[number, number]> {
    const pairs: Array<[number, number]> = [];
    for (let index = 0; index + 1 < doc.cues.length; index++) {
        const [left, right] = [doc.cues[index], doc.cues[index + 1]];
        if (left.endFrame > right.startFrame) pairs.push([left.id, right.id]);
    }
    return pairs;
}

export function totalSpan(doc: CueList): [number, number] | undefined {
    const first = doc.cues[0];
    const last = doc.cues[doc.cues.length - 1];
    if (!first || !last) return undefined;
    return [first.startFrame, last.endFrame];
}

export function cueAt(doc: CueList, frame: number): Cue | undefined {
    return doc.cues.find((cue) => contains(cue, frame));
}

export function contains(cue: Cue, frame: number): boolean {
    return frame >= cue.startFrame && frame < cue.endFrame;
}

export function duration(cue: Cue): number {
    return cue.endFrame - cue.startFrame;
}

/** Characters per second (newlines excluded), for the cue list's readability badge. */
export function cpsOf(cue: Cue, fps: Fps): number {
    const seconds = toSeconds(fps, duration(cue));
    if (seconds <= 0) return 0;
    return Math.round(cue.text.replace(/\n/g, '').length / seconds);
}

/** Split text at the word boundary nearest to the proportional target. */
export function splitText(text: string, ratio: number): [string, string] {
    const trimmed = text.trim();
    if (trimmed === '') return ['', ''];
    const chars = Array.from(trimmed);
    const wordStarts: number[] = [];
    let insideWord = false;
    chars.forEach((character, index) => {
        if (/\s/.test(character)) {
            insideWord = false;
        } else if (!insideWord) {
            wordStarts.push(index);
            insideWord = true;
        }
    });
    if (wordStarts.length === 0) return [trimmed, trimmed];

    const target = Math.floor(chars.length * Math.min(1, Math.max(0, ratio)));
    let splitAt = wordStarts[0];
    for (const start of wordStarts) {
        if (Math.abs(start - target) < Math.abs(splitAt - target)) splitAt = start;
    }
    if (splitAt === 0) {
        if (wordStarts.length === 1) return [trimmed, trimmed];
        splitAt = wordStarts[1];
    }
    return [chars.slice(0, splitAt).join('').trim(), chars.slice(splitAt).join('').trim()];
}

function joinText(left: string, right: string): string {
    const [leftTrimmed, rightTrimmed] = [left.trim(), right.trim()];
    if (leftTrimmed === '') return rightTrimmed;
    if (rightTrimmed === '') return leftTrimmed;
    return `${leftTrimmed} ${rightTrimmed}`;
}

function validateTiming(startFrame: number, endFrame: number): void {
    if (startFrame < 0 || startFrame >= endFrame) {
        throw new Error(`invalid cue timing: start ${startFrame} must be >= 0 and < end ${endFrame}`);
    }
}

function indexOf(doc: SubtitleDoc, id: number): number {
    const index = doc.cues.findIndex((cue) => cue.id === id);
    if (index === -1) notFound(id);
    return index;
}

function findCueOrThrow(doc: SubtitleDoc, id: number): Cue {
    return cueById(doc, id) ?? notFound(id);
}

function notFound(id: number): never {
    throw new Error(`cue ${id} not found`);
}

function takeNextId(doc: SubtitleDoc): number {
    const maxUsed = doc.cues.reduce((max, cue) => Math.max(max, cue.id), 0);
    doc.nextId = Math.max(doc.nextId, maxUsed + 1);
    const id = doc.nextId;
    doc.nextId += 1;
    return id;
}

function insertSorted(doc: SubtitleDoc, cue: Cue): void {
    let position = doc.cues.length;
    for (let index = 0; index < doc.cues.length; index++) {
        const existing = doc.cues[index];
        if (existing.startFrame > cue.startFrame || (existing.startFrame === cue.startFrame && existing.id > cue.id)) {
            position = index;
            break;
        }
    }
    doc.cues.splice(position, 0, cue);
}

function sortCues(doc: SubtitleDoc): void {
    doc.cues.sort((a, b) => a.startFrame - b.startFrame || a.id - b.id);
}

/** Anything carrying a cue list (SubtitleDoc, or the editor's document). */
export type CueList = { cues: Cue[] };
