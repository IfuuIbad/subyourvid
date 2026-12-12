// Pure logic for the export dialog (ExportDialog owns the I/O).
// Job API contract: src/http/handlers/project_export_jobs.rs (snake_case kind/status).

import type { MessageKey } from '../i18n';

export type SubtitleFormat = 'srt' | 'vtt' | 'ass';

export type VideoKind = 'mp4_shorts' | 'mp4_landscape';

export type ExportKind = VideoKind | SubtitleFormat;

/** Layout cards on the Video tab; selecting both queues two jobs. */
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
];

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
    return kind === 'mp4_shorts' || kind === 'mp4_landscape';
}

/** True while any job still needs polling. */
export function hasActiveJobs(jobs: readonly ExportJob[]): boolean {
    return jobs.some((job) => !jobView(job).terminal);
}
