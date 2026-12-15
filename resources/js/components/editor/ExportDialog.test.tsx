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
    it('defaults to the MP4 format with both layout cards and their sizes', () => {
        const html = renderToString(
            <ExportDialog projectId={5} sourceWidth={1920} sourceHeight={1080} onClose={() => {}} />,
        );

        expect(html).toContain('>MP4<');
        expect(html).toContain('>SRT<');
        expect(html).toContain('>VTT<');
        expect(html).toContain('>ASS<');
        expect(html).toContain('Landscape 16:9');
        expect(html).toContain('Shorts 9:16');
        expect(html).toContain('Start export');
    });

    it('shows the project meta line when the caller provides it', () => {
        const html = renderToString(
            <ExportDialog
                projectId={5}
                projectName="Interview Ep. 12"
                durationLabel="03:41,200"
                cueCount={48}
                sourceWidth={1920}
                sourceHeight={1080}
                onClose={() => {}}
            />,
        );

        expect(html).toContain('Interview Ep. 12 · 03:41,200 · 48 cue');
    });

    it('shows the export folder setting with its label and an editable path', () => {
        const html = renderToString(
            <ExportDialog projectId={5} sourceWidth={1920} sourceHeight={1080} onClose={() => {}} />,
        );

        expect(html).toContain('Export folder');
        expect(html).toContain('id="export-folder"');
        expect(html).toContain('no download needed');
    });
});

describe('<JobList> progress state rendering', () => {
    const noop = () => {};

    it('renders a progress bar with the live percent while running', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ status: 'running', progress: 42 })]}
                onRetry={noop}
                onOpenFolder={noop}
                openFolderFallback={null}
            />,
        );

        expect(html).toContain('role="progressbar"');
        expect(html).toContain('aria-valuenow="42"');
        expect(html).toContain('width:42%');
        expect(html).toContain('Exporting…');
    });

    it('renders open-folder as primary and download as secondary once the job is done', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ status: 'done', progress: 100 })]}
                onRetry={noop}
                onOpenFolder={noop}
                openFolderFallback={null}
            />,
        );

        expect(html).toContain('Open folder');
        expect(html).toContain('href="/api/projects/5/export-jobs/7/download"');
        expect(html).toContain('Download');
        expect(html).not.toContain('role="progressbar"');
    });

    it('shows the saved path as a fallback when opening the folder is unsupported', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ id: 7, status: 'done', progress: 100 })]}
                onRetry={noop}
                onOpenFolder={noop}
                openFolderFallback={{ jobId: 7, path: 'C:\\Users\\me\\Videos\\SubYourVid\\7-shorts.mp4' }}
            />,
        );

        expect(html).toContain('C:\\Users\\me\\Videos\\SubYourVid\\7-shorts.mp4');
    });

    it('renders the ffmpeg error and a retry button when the job failed', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ status: 'failed', progress: 100, error: 'ffmpeg: boom' })]}
                onRetry={noop}
                onOpenFolder={noop}
                openFolderFallback={null}
            />,
        );

        expect(html).toContain('ffmpeg: boom');
        expect(html).toContain('Retry');
    });

    it('renders one row per job with its layout label', () => {
        const html = renderToString(
            <JobList
                jobs={[job({ id: 1, kind: 'mp4_landscape', status: 'queued', progress: 0 }), job({ id: 2 })]}
                onRetry={noop}
                onOpenFolder={noop}
                openFolderFallback={null}
            />,
        );

        expect(html).toContain('Landscape 16:9');
        expect(html).toContain('Shorts 9:16');
    });
});
