import type { Fps } from '../../../lib/time';

export interface Cue {
    id: number;
    start: number;
    end: number;
    text: string;
}

// Track-aware selection: a segment bar or a cue bar, never both.
export type Selection = { kind: 'segment'; id: number } | { kind: 'cue'; id: number } | null;

export interface Project {
    id: number;
    name: string;
    duration: number;
    updatedAt: string;
    status: 'draft' | 'review' | 'exported';
    fps: Fps;
    videoSrc?: string;
}
