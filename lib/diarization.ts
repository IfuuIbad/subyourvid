// Auto speaker detection (diarization): the run's state machine and the
// suggestion hygiene that keeps auto labels from clobbering manual work.
// Editor-side ops like lib/speakers.ts; the Rust side only computes segments
// (src/jobs/diarize.rs writes them to projects/{id}/diarization.json).

import { type Cue, type Speaker } from './subtitle';
import { toSeconds, type Fps } from './time';

/** One contiguous stretch of speech attributed to a speaker index (0-based). */
export interface DiarizeSegment {
    start: number;
    end: number;
    speaker: number;
}

export type DiarizeState = 'queued' | 'running' | 'done' | 'error' | 'cancelled';

/** Which pipeline step a running job is inside (server labels the bar). */
export type DiarizePhase = 'downloading' | 'extracting' | 'diarizing';

export interface DiarizeStatus {
    state: DiarizeState;
    progress: number;
    phase?: DiarizePhase;
    segments?: DiarizeSegment[];
    error?: string;
}

/** UI step of the auto-detect flow; idle = no run has happened yet. */
export type DiarizeStep = 'idle' | 'queued' | 'running' | 'done' | 'error' | 'cancelled';

/** queued -> running -> done; errors and cancel end the run terminal. */
export function stepOf(status: DiarizeStatus | null | undefined): DiarizeStep {
    switch (status?.state) {
        case 'queued':
            return 'queued';
        case 'running':
            return 'running';
        case 'done':
            return 'done';
        case 'error':
            return 'error';
        case 'cancelled':
            return 'cancelled';
        default:
            return 'idle';
    }
}

/** A run in flight: the menu offers re-attach + cancel, nothing else. */
export function isBusy(step: DiarizeStep): boolean {
    return step === 'queued' || step === 'running';
}

/** Starting (or re-running) is only possible outside a live run. */
export function canStart(step: DiarizeStep): boolean {
    return !isBusy(step);
}

/** Detection mode of the speaker menu; manual is instant, zero compute, default. */
export type DetectionMode = 'manual' | 'auto';

/** The run button lives in the auto flow only, and never mid-run. */
export function canRunAuto(mode: DetectionMode, step: DiarizeStep): boolean {
    return mode === 'auto' && canStart(step);
}

/** How many speaker rows the detected segments need (0 when there are none). */
export function speakerCountNeeded(segments: DiarizeSegment[]): number {
    return segments.reduce((max, segment) => Math.max(max, segment.speaker + 1), 0);
}

/** The detected speaker index for a cue: the segment overlapping it the most. */
function speakerIndexFor(segments: DiarizeSegment[], cue: Cue, fps: Fps): number | undefined {
    const start = toSeconds(fps, cue.startFrame);
    const end = toSeconds(fps, cue.endFrame);
    let best: number | undefined;
    let bestOverlap = 0;
    for (const segment of segments) {
        const overlap = Math.min(end, segment.end) - Math.max(start, segment.start);
        if (overlap > bestOverlap) {
            best = segment.speaker;
            bestOverlap = overlap;
        }
    }
    return best;
}

/**
 * Apply detected segments as cue labels. Suggestions never destroy manual
 * work: without `force` ('paksa ulang') only unlabeled cues get filled, while
 * `force` relabels every cue a segment covers. Every applied label carries
 * `speakerSuggested: true` until the user confirms or overrides it.
 */
export function applySpeakerSuggestions(
    cues: Cue[],
    segments: DiarizeSegment[],
    fps: Fps,
    speakers: Speaker[],
    options: { force?: boolean } = {},
): Cue[] {
    return cues.map((cue) => {
        if (!options.force && cue.speakerId != null) return cue;
        const index = speakerIndexFor(segments, cue, fps);
        const speakerId = index === undefined ? undefined : speakers[index]?.id;
        if (speakerId === undefined || speakerId === cue.speakerId) return cue;
        return { ...cue, speakerId, speakerSuggested: true };
    });
}

/** Accept-all: confirm every auto label, clearing the review badges. */
export function acceptSpeakerSuggestions(cues: Cue[]): Cue[] {
    return cues.map((cue) => (cue.speakerSuggested ? { ...cue, speakerSuggested: undefined } : cue));
}

/** Cues still carrying an unconfirmed auto label (the 'hasil auto' badge). */
export function suggestedCueIds(cues: Cue[]): number[] {
    return cues.filter((cue) => cue.speakerSuggested === true).map((cue) => cue.id);
}

interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.localStorage;
}

const detectionModeKey = (projectId: number) => `subyourvid.detectionMode.${projectId}`;

/**
 * Detection mode persists per project (per browser): the menu is opened and
 * closed independently of the transcribe dialog, so the auto-chain needs the
 * last pick even when the menu that set it isn't mounted.
 */
export function loadDetectionMode(projectId: number, storage: StorageLike | null = defaultStorage()): DetectionMode {
    return storage?.getItem(detectionModeKey(projectId)) === 'auto' ? 'auto' : 'manual';
}

export function saveDetectionMode(
    projectId: number,
    mode: DetectionMode,
    storage: StorageLike | null = defaultStorage(),
): void {
    storage?.setItem(detectionModeKey(projectId), mode);
}
