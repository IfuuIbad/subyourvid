// Pure logic for the auto-subtitle flow (TranscribeDialog owns the I/O).
// Server statuses come from GET /api/projects/{id}/transcribe
// (src/support/transcription.rs): snake_case state + progress percent.

import type { MessageKey } from '../i18n';
import type { SubtitleDoc } from '../../../lib/subtitle';
import { isBusy, stepOf, type DetectionMode, type DiarizeStatus } from '../../../lib/diarization';

/** The three picker choices per the README model table; `large-v3` is the
 * default — `small` hallucinated/censored profanity badly across every eval
 * fixture, see docs/eval/whisper-id-accuracy.md. */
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

/** Backend choice sent with every transcribe run (server persists per project). */
export const DEVICE_CHOICES = [
    { device: 'gpu', labelKey: 'transcribe.device.gpu' },
    { device: 'cpu', labelKey: 'transcribe.device.cpu' },
] as const satisfies ReadonlyArray<{ device: string; labelKey: MessageKey }>;

export type DeviceChoice = (typeof DEVICE_CHOICES)[number]['device'];

/** The local backend whisper-cli actually picked, from `GET /api/models`; `null`
 * until at least one model is installed (whisper.cpp only detects its backend
 * while loading a model). */
export interface DeviceInfo {
    name: string;
    backend: 'vulkan' | 'cpu';
}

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

/** True once any noise knob has moved off its default, for the collapsed summary badge. */
export function isCustomNoise(noise: NoiseSettings): boolean {
    const base = defaultNoise();
    return (
        noise.vadEnabled !== base.vadEnabled ||
        noise.vadThreshold !== base.vadThreshold ||
        noise.noSpeechThreshold !== base.noSpeechThreshold ||
        noise.denoise !== base.denoise
    );
}

/** The POST body for a transcribe run: chosen model + pinned language + noise knobs + device
 * + project keywords. Blank keywords are omitted so an un-edited re-run keeps
 * the project's previously saved list instead of overwriting it with an empty string. */
export function startBody(
    model: string,
    language: LanguageChoice,
    noise: NoiseSettings,
    device: DeviceChoice,
    keywords: string,
): { model: string; language: LanguageChoice; device: DeviceChoice; keywords?: string } & NoiseSettings {
    return { model, language, device, ...noise, ...(keywords.trim() ? { keywords: keywords.trim() } : {}) };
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
    /** Audio length (seconds), the estimate's denominator; absent on older status files. */
    audioDurationSecs?: number;
    /** Wall-clock run start (epoch ms), so elapsed time survives a reload. */
    startedAtMs?: number;
    /** True when GPU was requested but this run fell back to CPU because the
     * Vulkan loader isn't on this machine; absent on older status files. */
    gpuFallback?: boolean;
}

export type Phase = 'pick' | 'starting' | 'queued' | 'running' | 'review' | 'detecting' | 'failed' | 'missing-model';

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

/** Auto-chain matrix (mode x completion): a completed transcription chains
 * into auto speaker detection only in mode Otomatis. */
export function shouldAutoChain(mode: DetectionMode, state: ServerState | undefined): boolean {
    return mode === 'auto' && state === 'done';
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

/** The chained diarize run no longer needs the dialog open once it reaches a
 * terminal state (done/error/cancelled); null means it hasn't started yet. */
export function detectingDone(diarizeStatus: DiarizeStatus | null): boolean {
    return diarizeStatus !== null && !isBusy(stepOf(diarizeStatus));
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
    /** File size once installed; `null` while not installed. */
    sizeBytes: number | null;
    /** Whether this is the model the transcribe picker preselects. */
    default: boolean;
}

/** The full `GET /api/models` payload: every model's state, the detected
 * backend, and the total disk space every installed model (plus the shared
 * VAD model) uses. */
export interface ModelsResponse {
    models: ModelStatus[];
    device: DeviceInfo | null;
    diskUsageBytes: number;
}

/** Why the Model AI page should block uninstalling this model, mirroring the
 * server's guard (`http::handlers::models::destroy`): a model mid-download,
 * or the last installed model while it's the default, can't be removed. */
export type UninstallBlockedReason = 'downloading' | 'lastDefault' | null;

export function uninstallBlockedReason(model: ModelStatus, models: ModelStatus[]): UninstallBlockedReason {
    if (downloadPhase(model.progress) === 'downloading') return 'downloading';
    if (model.default && !models.some((other) => other.name !== model.name && other.installed)) {
        return 'lastDefault';
    }
    return null;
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
        case 'detecting':
            return 'transcribe.phase.detectingSpeakers';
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

/** Whisper's percent frozen this long reads as a hang; past this we say so, but
 * keep showing a climbing bar (the elapsed/duration estimate) instead of going dead. */
export const FROZEN_MS = 60_000;

export function isFrozen(lastProgressAt: number, now: number): boolean {
    return now - lastProgressAt >= FROZEN_MS;
}

/** No progress at all (including a job that never left `queued`) this long
 * reads as stuck rather than slow — past this we stop polling forever and
 * offer a retry instead. Longer than `FROZEN_MS` (which still expects whisper
 * to be alive and just quiet) since this also has to cover a worker that
 * crashed before ever reserving the job. */
export const STUCK_MS = 120_000;

export function isStuck(lastProgressAt: number, now: number): boolean {
    return now - lastProgressAt >= STUCK_MS;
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

/** Whisper's own percent is silent for extract/parse, and routinely for whole
 * transcribing runs on builds that don't print `progress = N%`; a bar that never
 * moves reads as dead. This heuristic assumes decoding runs at roughly this
 * multiple of the audio's own length, so a bare elapsed clock becomes a
 * climbing (labeled) guess instead. */
const ESTIMATE_REALTIME_FACTOR = 1.5;

/** Seconds since the run's wall-clock start, or null when the server hasn't sent one. */
export function elapsedSecs(startedAtMs: number | null | undefined, now: number): number | null {
    return startedAtMs == null ? null : Math.max(0, (now - startedAtMs) / 1000);
}

/** Capped below 100 — it is a guess, and only the real `done` state may claim finished. */
export function estimatePercent(elapsed: number, audioDurationSecs: number): number {
    if (audioDurationSecs <= 0) return 0;
    const percent = (elapsed / (audioDurationSecs * ESTIMATE_REALTIME_FACTOR)) * 100;
    return Math.min(99, Math.max(0, Math.round(percent)));
}

export function estimateRemainingSecs(elapsed: number, audioDurationSecs: number): number | null {
    if (audioDurationSecs <= 0) return null;
    return Math.max(0, Math.round(audioDurationSecs * ESTIMATE_REALTIME_FACTOR - elapsed));
}

export interface ProgressDisplay {
    percent: number;
    /** True once we fell back to the elapsed/duration guess rather than whisper's own percent. */
    estimated: boolean;
    etaSeconds: number | null;
}

/**
 * What the dialog should show for percent/ETA: whisper's live percent while it
 * is fresh (transcribing phase, updated within `FROZEN_MS`), otherwise the
 * elapsed/duration estimate when a duration is known, otherwise the last real
 * percent rather than nothing — the bar never goes dead.
 */
export function progressDisplay(
    status: TranscribeStatus | null | undefined,
    samples: ProgressSample[],
    lastProgressAt: number,
    now: number,
): ProgressDisplay | null {
    if (!status || (status.state !== 'queued' && status.state !== 'running')) return null;
    // Queued means no worker has started the job yet, however long that takes
    // (a dead worker, a busy queue) — the elapsed/duration guess below only
    // applies once work has actually begun, or a stalled queue would read as
    // a climbing, almost-done bar instead of the truthful flat 0%.
    if (status.state === 'queued') {
        return { percent: status.progress, estimated: false, etaSeconds: null };
    }
    const live = status.phase === 'transcribing' && !isFrozen(lastProgressAt, now);
    if (live) {
        return { percent: status.progress, estimated: false, etaSeconds: etaSeconds(samples, status.progress) };
    }
    const elapsed = elapsedSecs(status.startedAtMs, now);
    if (elapsed !== null && status.audioDurationSecs) {
        return {
            percent: estimatePercent(elapsed, status.audioDurationSecs),
            estimated: true,
            etaSeconds: estimateRemainingSecs(elapsed, status.audioDurationSecs),
        };
    }
    return { percent: status.progress, estimated: false, etaSeconds: etaSeconds(samples, status.progress) };
}

/** The denominator text ("8m 42s" of) once the project's own frame count gives us one. */
export function audioDurationLabel(audioDurationSecs: number | null | undefined): string | null {
    return audioDurationSecs != null && audioDurationSecs > 0 ? formatDuration(audioDurationSecs) : null;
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
