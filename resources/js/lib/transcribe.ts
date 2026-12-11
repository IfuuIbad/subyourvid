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

/** Language picker choices; `auto` keeps whisper.cpp's own detection. */
export const LANGUAGE_CHOICES = [
    { language: 'auto', labelKey: 'transcribe.language.auto' },
    { language: 'id', labelKey: 'transcribe.language.id' },
    { language: 'en', labelKey: 'transcribe.language.en' },
] as const satisfies ReadonlyArray<{ language: string; labelKey: MessageKey }>;

export type LanguageChoice = (typeof LANGUAGE_CHOICES)[number]['language'];

/** Noise-control knobs sent with every transcribe run (server persists per project). */
export interface NoiseSettings {
    vadEnabled: boolean;
    vadThreshold: number;
    noSpeechThreshold: number;
    denoise: boolean;
}

/** VAD on by default (anti-hallucination); denoise stays opt-in. */
export function defaultNoise(): NoiseSettings {
    return { vadEnabled: true, vadThreshold: 0.5, noSpeechThreshold: 0.6, denoise: false };
}

/** Slider values stay on the 0..1 grid the API enforces. */
export function clampThreshold(value: number): number {
    return Math.min(1, Math.max(0, value));
}

/** The POST body for a transcribe run: chosen model + pinned language + noise knobs. */
export function startBody(
    model: string,
    language: LanguageChoice,
    noise: NoiseSettings,
): { model: string; language: LanguageChoice } & NoiseSettings {
    return { model, language, ...noise };
}

/** Review step label for the run's language; unknown values fall back to auto. */
export function languageLabelKey(language: string | undefined): MessageKey {
    return LANGUAGE_CHOICES.find((choice) => choice.language === language)?.labelKey ?? 'transcribe.language.auto';
}

export type ServerState = 'queued' | 'running' | 'done' | 'error';

/** Live pipeline phase while the job runs; older servers omit it. */
export type TranscribePhase = 'extracting' | 'transcribing' | 'parsing';

export interface TranscribeStatus {
    state: ServerState;
    progress: number;
    model: string;
    language?: string;
    phase?: TranscribePhase;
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

/** Terminal fallback for the rare case where the in-app download cannot run. */
export function downloadCommand(model: string): string {
    return `cargo run -- model:download ${model}`;
}

/** One model's server state from `GET /api/models` (snake_case -> camelCase JSON). */
export interface DownloadProgress {
    state: 'downloading' | 'installed' | 'error' | 'cancelled';
    bytesDownloaded: number;
    bytesTotal: number;
    bytesPerSecond: number;
    etaSeconds?: number | null;
    error?: string;
}

export interface ModelStatus {
    name: string;
    installed: boolean;
    downloading: boolean;
    progress: DownloadProgress | null;
}

/** Row state: idle shows the download button, done fires the auto-continue. */
export type DownloadPhase = 'idle' | 'downloading' | 'done' | 'error';

/** idle -> downloading -> done (auto-transcribe); error keeps a retry. */
export function downloadPhase(progress: DownloadProgress | null | undefined): DownloadPhase {
    switch (progress?.state) {
        case 'downloading':
            return 'downloading';
        case 'installed':
            return 'done';
        case 'error':
            return 'error';
        default:
            return 'idle';
    }
}

/** Transcription starts only for the model the user asked to download. */
export function shouldAutoTranscribe(phase: DownloadPhase, requested: string | null, model: string): boolean {
    return phase === 'done' && requested === model;
}

export function canRetryDownload(phase: DownloadPhase): boolean {
    return phase === 'error';
}

export function downloadPercent(progress: DownloadProgress | null | undefined): number {
    if (!progress || progress.bytesTotal <= 0) return 0;
    return Math.min(100, Math.round((progress.bytesDownloaded / progress.bytesTotal) * 100));
}

export function formatMegabytes(bytes: number): string {
    const mb = Math.max(0, bytes) / 1_000_000;
    return mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
}

export function formatSpeed(bytesPerSecond: number): string {
    return `${formatMegabytes(bytesPerSecond)}/s`;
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

/** Label for what the job is actually doing right now; falls back to the coarse stage text. */
export function phaseLabelKey(status: TranscribeStatus | null | undefined, phase: Phase): MessageKey {
    switch (status?.phase) {
        case 'extracting':
            return 'transcribe.phase.extracting';
        case 'transcribing':
            return 'transcribe.phase.transcribing';
        case 'parsing':
            return 'transcribe.phase.parsing';
        default:
            return stageKey(phase);
    }
}

/** Whisper reports a percent mid-transcription; extraction and parsing stay label-only. */
export function showsPercent(status: TranscribeStatus | null | undefined): boolean {
    return status?.phase === 'transcribing' || (status?.state === 'running' && status.phase === undefined);
}

/** A bar frozen this long is indistinguishable from a hang: fall back to indeterminate + elapsed. */
export const STALL_MS = 30_000;

export function isStalled(lastProgressAt: number, now: number): boolean {
    return now - lastProgressAt >= STALL_MS;
}

export interface ProgressSample {
    at: number;
    progress: number;
}

/** Remaining seconds from the rolling rate over the recent samples, or null without one. */
export function etaSeconds(samples: ProgressSample[], progress: number): number | null {
    const window = samples.slice(-5);
    if (window.length < 2 || progress >= 100) return null;
    const first = window[0];
    const last = window[window.length - 1];
    const elapsed = (last.at - first.at) / 1000;
    const rate = (last.progress - first.progress) / elapsed;
    if (elapsed <= 0 || rate <= 0) return null;
    return Math.round((100 - progress) / rate);
}

export function formatDuration(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    const minutes = Math.floor(total / 60);
    if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${String(total % 60).padStart(2, '0')}s`;
    return `${total % 60}s`;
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
