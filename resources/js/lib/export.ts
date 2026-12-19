// Pure logic for the export dialog (ExportDialog owns the I/O).
// Job API contract: src/http/handlers/project_export_jobs.rs (snake_case kind/status).

import type { MessageKey } from '../i18n';

export type SubtitleFormat = 'srt' | 'vtt' | 'ass';

export type VideoKind = 'mp4_shorts' | 'mp4_landscape' | 'mp4_square';

export type ExportKind = VideoKind | SubtitleFormat;

export type Encoder = 'libx264' | 'h264_nvenc';

/** Layout cards on the Video tab; selecting more than one queues one job each. */
export interface LayoutChoice {
    kind: VideoKind;
    labelKey: MessageKey;
    descKey: MessageKey;
    width: number;
    height: number;
}

export const LAYOUTS: readonly LayoutChoice[] = [
    {
        kind: 'mp4_landscape',
        labelKey: 'export.layout.landscape',
        descKey: 'export.layout.landscape.desc',
        width: 1920,
        height: 1080,
    },
    {
        kind: 'mp4_shorts',
        labelKey: 'export.layout.shorts',
        descKey: 'export.layout.shorts.desc',
        width: 1080,
        height: 1920,
    },
    {
        kind: 'mp4_square',
        labelKey: 'export.layout.square',
        descKey: 'export.layout.square.desc',
        width: 1080,
        height: 1080,
    },
];

/** Resolution/fps/encoder/quality/burn options shared by every selected layout in one request. */
export interface ExportOptions {
    resolutionHeight: number | null;
    fps: number | null;
    encoder: Encoder;
    crf: number;
    burnSubtitles: boolean;
    burnAvatars: boolean;
    separateSrt: boolean;
}

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
    resolutionHeight: null,
    fps: null,
    encoder: 'libx264',
    crf: 20,
    burnSubtitles: true,
    burnAvatars: true,
    separateSrt: false,
};

/** The extra body fields `POST /export-jobs` reads alongside `kinds` (see `buildVideoExportBody`). */
export function buildExportOptionsBody(options: ExportOptions) {
    return {
        resolutionHeight: options.resolutionHeight,
        fps: options.fps,
        encoder: options.encoder,
        crf: options.crf,
        burnSubtitles: options.burnSubtitles,
        burnAvatars: options.burnAvatars,
        separateSrt: options.separateSrt,
    };
}

/** Quality bucket label for the slider's readout ("Tinggi · CQ 20"). */
export function qualityLabelKey(crf: number): MessageKey {
    if (crf <= 18) return 'export.quality.veryHigh';
    if (crf <= 23) return 'export.quality.high';
    if (crf <= 28) return 'export.quality.medium';
    return 'export.quality.low';
}

/** The pixel dimensions one layout actually renders at, honoring a resolution override
 * while keeping the layout's own aspect ratio (mirrors `export_video::resolved_layout`). */
export function resolvedDimensions(kind: VideoKind, overrideHeight: number | null): { width: number; height: number } {
    const native = LAYOUTS.find((layout) => layout.kind === kind)!;
    if (overrideHeight == null) return { width: native.width, height: native.height };
    const height = Math.floor(overrideHeight / 2) * 2;
    const width = Math.floor((height * native.width) / native.height / 2) * 2;
    return { width, height };
}

export interface ExportEstimate {
    bytes: number;
    seconds: number;
}

/** Rough size/time estimate for the selected layouts — labeled as an estimate in the UI,
 * not a promise: real encoder output varies with scene content, not just these knobs. */
export function estimateExport(
    kinds: readonly VideoKind[],
    options: ExportOptions,
    sourceFps: number,
    durationSeconds: number,
): ExportEstimate {
    const fps = options.fps ?? sourceFps;
    // x264/NVENC's CRF/CQ roughly halves bitrate every +6; 0.08 bits/pixel at CRF 23 is a
    // reasonable mid-quality baseline for "veryfast"-class presets.
    const bitsPerPixel = 0.08 * 2 ** ((23 - options.crf) / 6);
    const audioKbps = 128;

    let bytes = 0;
    let slowestSeconds = 0;
    for (const kind of kinds) {
        const { width, height } = resolvedDimensions(kind, options.resolutionHeight);
        const videoKbps = (width * height * fps * bitsPerPixel) / 1000;
        bytes += ((videoKbps + audioKbps) * 1000 * durationSeconds) / 8;

        // NVENC runs well faster than real time on modern GPUs; CPU "veryfast" scales
        // roughly linearly with pixel count relative to a 1080p baseline.
        const relativePixels = (width * height) / (1920 * 1080);
        const speedFactor = options.encoder === 'h264_nvenc' ? 0.25 : 0.6 * relativePixels;
        slowestSeconds = Math.max(slowestSeconds, durationSeconds * speedFactor);
    }
    return { bytes, seconds: Math.max(1, Math.round(slowestSeconds)) };
}

/** The layout card matching the source's own aspect starts checked; the other doesn't. */
export function defaultLayoutsFor(sourceWidth: number, sourceHeight: number): VideoKind[] {
    return sourceHeight > sourceWidth ? ['mp4_shorts'] : ['mp4_landscape'];
}

/** POST /api/projects/{id}/export-jobs body from the checked layout cards. */
export function buildVideoExportBody(selected: VideoKind[]): { kinds: VideoKind[] } {
    return { kinds: [...new Set(selected)] };
}

/** GET link for one subtitle file download (attachment response). */
export function subtitleDownloadUrl(projectId: number, format: SubtitleFormat): string {
    return `/api/projects/${projectId}/export?format=${format}`;
}

/** POST endpoint that opens Explorer with a finished export selected. */
export function openFolderUrl(projectId: number, jobId: number): string {
    return `/api/projects/${projectId}/export-jobs/${jobId}/open-folder`;
}

/** The export folder setting: `GET`/`PUT /api/export-settings`. */
export interface ExportSettings {
    path: string;
    isDefault: boolean;
    defaultPath: string;
    gpuAvailable: boolean;
}

export type ExportJobStatus = 'queued' | 'running' | 'done' | 'failed';

export interface ExportJob {
    id: number;
    kind: ExportKind;
    status: ExportJobStatus;
    progress: number;
    outputUrl: string;
    error: string | null;
}

/** What one job row renders: stage text, progress bar, and the trailing action. */
export interface JobView {
    stageKey: MessageKey;
    showProgress: boolean;
    action: 'download' | 'retry' | 'none';
    terminal: boolean;
}

export function jobView(job: ExportJob): JobView {
    switch (job.status) {
        case 'queued':
            return { stageKey: 'export.stage.queued', showProgress: true, action: 'none', terminal: false };
        case 'running':
            return { stageKey: 'export.stage.running', showProgress: true, action: 'none', terminal: false };
        case 'done':
            return { stageKey: 'export.stage.done', showProgress: false, action: 'download', terminal: true };
        case 'failed':
            return { stageKey: 'export.stage.error', showProgress: false, action: 'retry', terminal: true };
    }
}

export function kindLabelKey(kind: ExportKind): MessageKey {
    return `export.kind.${kind}`;
}

export function isVideoKind(kind: ExportKind): kind is VideoKind {
    return kind === 'mp4_shorts' || kind === 'mp4_landscape' || kind === 'mp4_square';
}

/** True while any job still needs polling. */
export function hasActiveJobs(jobs: readonly ExportJob[]): boolean {
    return jobs.some((job) => !jobView(job).terminal);
}
