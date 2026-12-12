import { describe, expect, it } from 'vitest';

import {
    LAYOUTS,
    buildVideoExportBody,
    defaultLayoutsFor,
    hasActiveJobs,
    jobView,
    kindLabelKey,
    subtitleDownloadUrl,
    type ExportJob,
    type ExportKind,
    type ExportJobStatus,
} from './export';

function job(status: ExportJobStatus, progress: number, patch: Partial<ExportJob> = {}): ExportJob {
    return {
        id: 7,
        kind: 'mp4_shorts',
        status,
        progress,
        outputUrl: '/api/projects/1/export-jobs/7/download',
        error: null,
        ...patch,
    };
}

describe('video export payload builder', () => {
    it('sends every selected layout as a queue kind', () => {
        expect(buildVideoExportBody(['mp4_landscape', 'mp4_shorts'])).toEqual({
            kinds: ['mp4_landscape', 'mp4_shorts'],
        });
    });

    it('queues one job for a single layout', () => {
        expect(buildVideoExportBody(['mp4_shorts'])).toEqual({ kinds: ['mp4_shorts'] });
    });

    it('ignores duplicate selections', () => {
        expect(buildVideoExportBody(['mp4_shorts', 'mp4_shorts', 'mp4_landscape'])).toEqual({
            kinds: ['mp4_shorts', 'mp4_landscape'],
        });
    });

    it('preserves selection order', () => {
        expect(buildVideoExportBody(['mp4_shorts', 'mp4_landscape']).kinds).toEqual(['mp4_shorts', 'mp4_landscape']);
    });
});

describe('layout cards', () => {
    it('offers Landscape 16:9 and Shorts 9:16 with their output sizes', () => {
        expect(LAYOUTS.map((layout) => [layout.kind, layout.width, layout.height])).toEqual([
            ['mp4_landscape', 1920, 1080],
            ['mp4_shorts', 1080, 1920],
        ]);
    });

    it('maps every layout and subtitle kind to a label key', () => {
        const kinds: ExportKind[] = ['mp4_landscape', 'mp4_shorts', 'srt', 'vtt', 'ass'];
        for (const kind of kinds) expect(kindLabelKey(kind)).toBe(`export.kind.${kind}`);
    });
});

describe('default layout by source aspect', () => {
    it('defaults a portrait source to Shorts only', () => {
        expect(defaultLayoutsFor(1080, 1920)).toEqual(['mp4_shorts']);
    });

    it('defaults a landscape source to Landscape only', () => {
        expect(defaultLayoutsFor(1920, 1080)).toEqual(['mp4_landscape']);
    });

    it('defaults a square source to Landscape', () => {
        expect(defaultLayoutsFor(1000, 1000)).toEqual(['mp4_landscape']);
    });
});

describe('subtitle file links', () => {
    it('points each format at the export endpoint', () => {
        expect(subtitleDownloadUrl(3, 'srt')).toBe('/api/projects/3/export?format=srt');
        expect(subtitleDownloadUrl(3, 'vtt')).toBe('/api/projects/3/export?format=vtt');
        expect(subtitleDownloadUrl(3, 'ass')).toBe('/api/projects/3/export?format=ass');
    });
});

describe('progress state rendering', () => {
    it('shows a progress bar with no action while queued or running', () => {
        expect(jobView(job('queued', 0))).toEqual({
            stageKey: 'export.stage.queued',
            showProgress: true,
            action: 'none',
            terminal: false,
        });
        expect(jobView(job('running', 42))).toEqual({
            stageKey: 'export.stage.running',
            showProgress: true,
            action: 'none',
            terminal: false,
        });
    });

    it('offers the download link once done', () => {
        const view = jobView(job('done', 100));
        expect(view.action).toBe('download');
        expect(view.stageKey).toBe('export.stage.done');
        expect(view.terminal).toBe(true);
    });

    it('offers retry with the ffmpeg error once failed', () => {
        const failed = job('failed', 100, { error: 'ffmpeg: boom' });
        const view = jobView(failed);
        expect(view.action).toBe('retry');
        expect(view.stageKey).toBe('export.stage.error');
        expect(view.terminal).toBe(true);
        expect(failed.error).toBe('ffmpeg: boom');
    });

    it('keeps polling while any job is unfinished', () => {
        expect(hasActiveJobs([job('done', 100), job('running', 10)])).toBe(true);
        expect(hasActiveJobs([job('done', 100), job('failed', 100)])).toBe(false);
    });
});
