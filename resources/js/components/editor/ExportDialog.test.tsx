import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ExportDialog, JobList } from './ExportDialog';
import type { ExportJob } from '../../lib/export';

function job(patch: Partial<ExportJob> = {}): ExportJob {
    return {
        id: 7,
        kind: 'mp4_shorts',
        status: 'running',
        progress: 42,
        outputUrl: '/api/projects/5/export-jobs/7/download',
        error: null,
        ...patch,
    };
}

describe('<ExportDialog>', () => {
    it('offers both format tabs and both layout cards with their sizes', () => {
        const html = renderToString(
            <ExportDialog projectId={5} sourceWidth={1920} sourceHeight={1080} onClose={() => {}} />,
        );

        expect(html).toContain('Subtitle files');
        expect(html).toContain('Video (MP4)');
        expect(html).toContain('Landscape 16:9');
        expect(html).toContain('1920×1080');
        expect(html).toContain('Shorts 9:16');
        expect(html).toContain('1080×1920');
    });

    it('links each subtitle format at the export endpoint', () => {
        const html = renderToString(
            <ExportDialog projectId={5} sourceWidth={1920} sourceHeight={1080} onClose={() => {}} />,
        );

        for (const format of ['srt', 'vtt', 'ass']) {
            expect(html).toContain(`href="/api/projects/5/export?format=${format}"`);
        }
    });

    it('shows a one-line hint for each subtitle format', () => {
        const html = renderToString(
            <ExportDialog projectId={5} sourceWidth={1920} sourceHeight={1080} onClose={() => {}} />,
        );

        expect(html).toContain('SRT — plain text, works everywhere.');
        expect(html).toContain('VTT — plain text, built for the web.');
        expect(html).toContain('ASS — styled, for video editors.');
    });
});

describe('<JobList> progress state rendering', () => {
    it('renders a progress bar with the live percent while running', () => {
        const html = renderToString(<JobList jobs={[job({ status: 'running', progress: 42 })]} onRetry={() => {}} />);

        expect(html).toContain('role="progressbar"');
        expect(html).toContain('aria-valuenow="42"');
        expect(html).toContain('width:42%');
        expect(html).toContain('Exporting…');
    });

    it('renders the download button once the job is done', () => {
        const html = renderToString(<JobList jobs={[job({ status: 'done', progress: 100 })]} onRetry={() => {}} />);

        expect(html).toContain('href="/api/projects/5/export-jobs/7/download"');
        expect(html).toContain('Download');
        expect(html).not.toContain('role="progressbar"');
    });

    it('renders the ffmpeg error and a retry button when the job failed', () => {
        const html = renderToString(
            <JobList jobs={[job({ status: 'failed', progress: 100, error: 'ffmpeg: boom' })]} onRetry={() => {}} />,
        );

        expect(html).toContain('ffmpeg: boom');
        expect(html).toContain('Retry');
    });

    it('renders one row per job with its layout label', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ id: 1, kind: 'mp4_landscape', status: 'queued', progress: 0 }), job({ id: 2 })]}
                onRetry={() => {}}
            />,
        );

        expect(html).toContain('Landscape 16:9');
        expect(html).toContain('Shorts 9:16');
    });
});
