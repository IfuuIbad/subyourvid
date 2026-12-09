// Pure logic for the auto-subtitle flow (TranscribeDialog owns the I/O).
// Server statuses come from GET /api/projects/{id}/transcribe
// (src/support/transcription.rs): snake_case state + progress percent.

import type { MessageKey } from '../i18n';
import type { SubtitleDoc } from '../../../lib/subtitle';

/** The three picker choices per the README model table; `small` is the default. */
export const WHISPER_CHOICES = [
    { model: 'small', hintKey: 'transcribe.model.small.hint' },
    { model: 'base', hintKey: 'transcribe.model.base.hint' },
    { model: 'large-v3', hintKey: 'transcribe.model.large-v3.hint' },
] as const satisfies ReadonlyArray<{ model: string; hintKey: MessageKey }>;

export type WhisperChoice = (typeof WHISPER_CHOICES)[number]['model'];

export type ServerState = 'queued' | 'running' | 'done' | 'error';

export interface TranscribeStatus {
    state: ServerState;
    progress: number;
    model: string;
    error?: string;
}

export type Phase = 'pick' | 'starting' | 'queued' | 'running' | 'review' | 'failed' | 'missing-model';

/** queued -> running -> review (done); errors split into retry vs download prompt. */
export function phaseOf(status: TranscribeStatus): Phase {
    switch (status.state) {
        case 'queued':
            return 'queued';
        case 'running':
            return 'running';
        case 'done':
            return 'review';
        case 'error':
            return isMissingModelError(status.error) ? 'missing-model' : 'failed';
    }
}

export function isMissingModelError(error: string | undefined): boolean {
    return error !== undefined && error.includes('is not downloaded');
}

/**
 * Phase the dialog opens at after its mount-time GET /transcribe check: re-attach
 * to the job a refresh left behind, or start fresh at the picker when none exists.
 */
export function openPhase(status: TranscribeStatus | null | undefined): Phase {
    return status ? phaseOf(status) : 'pick';
}

/** Start is only clickable at the picker, and only once the re-attach check resolved. */
export function startEnabled(phase: Phase, checked: boolean): boolean {
    return checked && phase === 'pick';
}

/** No download endpoint exists yet (only the `model:download` console command). */
export function downloadCommand(model: string): string {
    return `cargo run -- model:download ${model}`;
}

export function stageKey(phase: Phase): MessageKey {
    switch (phase) {
        case 'queued':
        case 'pick':
        case 'starting':
            return 'transcribe.stage.queued';
        case 'running':
            return 'transcribe.stage.running';
        case 'review':
            return 'transcribe.stage.done';
        case 'failed':
        case 'missing-model':
            return 'transcribe.stage.error';
    }
}

/** One generated cue in the review list, before it hits the timeline. */
export interface ReviewRow {
    id: number;
    startFrame: number;
    endFrame: number;
    text: string;
    included: boolean;
}

export function reviewRows(doc: SubtitleDoc): ReviewRow[] {
    return doc.cues.map((cue) => ({ ...cue, included: true }));
}

/** The doc payload to PUT on accept: included cues only, inline edits applied. */
export function buildAcceptDoc(loaded: SubtitleDoc, rows: ReviewRow[]): SubtitleDoc {
    const byId = new Map(rows.map((row) => [row.id, row]));
    return {
        ...loaded,
        cues: loaded.cues
            .filter((cue) => byId.get(cue.id)?.included ?? false)
            .map((cue) => ({ ...cue, text: byId.get(cue.id)?.text ?? cue.text })),
    };
}
