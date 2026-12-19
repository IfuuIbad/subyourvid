import { describe, expect, it } from 'vitest';

import {
    DEFAULT_EXPORT_OPTIONS,
    LAYOUTS,
    buildExportOptionsBody,
    buildVideoExportBody,
    defaultLayoutsFor,
    estimateExport,
    hasActiveJobs,
    isVideoKind,
    jobView,
    kindLabelKey,
    qualityLabelKey,
    resolvedDimensions,
    subtitleDownloadUrl,
    type ExportJob,
    type ExportKind,
    type ExportJobStatus,
    type ExportOptions,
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
    it('offers Landscape 16:9, Shorts 9:16, and Square 1:1 with their output sizes', () => {
        expect(LAYOUTS.map((layout) => [layout.kind, layout.width, layout.height])).toEqual([
            ['mp4_landscape', 1920, 1080],
            ['mp4_shorts', 1080, 1920],
            ['mp4_square', 1080, 1080],
        ]);
    });

    it('maps every layout and subtitle kind to a label key', () => {
        const kinds: ExportKind[] = ['mp4_landscape', 'mp4_shorts', 'mp4_square', 'srt', 'vtt', 'ass'];
        for (const kind of kinds) expect(kindLabelKey(kind)).toBe(`export.kind.${kind}`);
    });

    it('treats mp4_square as a video kind', () => {
        expect(isVideoKind('mp4_square')).toBe(true);
    });
});

describe('export options', () => {
    it('sends every option field under its camelCase name', () => {
        expect(buildExportOptionsBody(DEFAULT_EXPORT_OPTIONS)).toEqual({
            resolutionHeight: null,
            fps: null,
            encoder: 'libx264',
            crf: 20,
            burnSubtitles: true,
            burnAvatars: true,
            separateSrt: false,
        });
    });

    it('buckets the quality slider into the same labels as the mockup', () => {
        expect(qualityLabelKey(18)).toBe('export.quality.veryHigh');
        expect(qualityLabelKey(20)).toBe('export.quality.high');
        expect(qualityLabelKey(26)).toBe('export.quality.medium');
        expect(qualityLabelKey(35)).toBe('export.quality.low');
    });

    it('keeps the native size with no override, and the aspect ratio with one', () => {
        expect(resolvedDimensions('mp4_landscape', null)).toEqual({ width: 1920, height: 1080 });
        expect(resolvedDimensions('mp4_landscape', 720)).toEqual({ width: 1280, height: 720 });
        expect(resolvedDimensions('mp4_shorts', 720)).toEqual({ width: 404, height: 720 });
        expect(resolvedDimensions('mp4_square', 720)).toEqual({ width: 720, height: 720 });
    });

    it('estimates a bigger file for a higher resolution, lower crf, or longer duration', () => {
        const options: ExportOptions = { ...DEFAULT_EXPORT_OPTIONS };
        const base = estimateExport(['mp4_landscape'], options, 30, 60);

        const biggerRes = estimateExport(['mp4_landscape'], { ...options, resolutionHeight: 2160 }, 30, 60);
        expect(biggerRes.bytes).toBeGreaterThan(base.bytes);

        const higherQuality = estimateExport(['mp4_landscape'], { ...options, crf: 10 }, 30, 60);
        expect(higherQuality.bytes).toBeGreaterThan(base.bytes);

        const longer = estimateExport(['mp4_landscape'], options, 30, 120);
        expect(longer.bytes).toBeGreaterThan(base.bytes);

        const gpu = estimateExport(['mp4_landscape'], { ...options, encoder: 'h264_nvenc' }, 30, 60);
        expect(gpu.seconds).toBeLessThan(base.seconds);
    });

    it('sums the estimate across every selected layout', () => {
        const options: ExportOptions = { ...DEFAULT_EXPORT_OPTIONS };
        const one = estimateExport(['mp4_landscape'], options, 30, 60);
        const two = estimateExport(['mp4_landscape', 'mp4_shorts'], options, 30, 60);
        expect(two.bytes).toBeGreaterThan(one.bytes);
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
