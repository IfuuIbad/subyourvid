import type { CuePlacement } from '../../../lib/style';
import type { Fps } from '../../../lib/time';

export interface Cue {
    id: number;
    start: number;
    end: number;
    text: string;
    speakerId?: number;
    placement?: CuePlacement;
}

// Track-aware selection: a segment bar or a cue bar, never both.
export type Selection = { kind: 'segment'; id: number } | { kind: 'cue'; id: number } | null;

export interface Project {
    id: number;
    name: string;
    fps: Fps;
    width: number;
    height: number;
    durationFrames: number;
    /** URL serving the source video (range requests supported, so seeking works). */
    videoSrc: string;
    /** URL serving the first-frame thumbnail, or null for projects uploaded before it existed. */
    thumbnailSrc: string | null;
    /** Date-only ISO (YYYY-MM-DD). */
    createdAt: string;
    status: ProjectStatus;
}

/** Dashboard status badge, derived server-side from transcription/export job state. */
export type ProjectStatus = 'draft' | 'transcribing' | 'ready' | 'exported' | 'failed';
