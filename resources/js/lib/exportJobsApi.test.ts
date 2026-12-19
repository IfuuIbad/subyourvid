import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadExportQueue } from './exportJobsApi';

describe('loadExportQueue', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('fetches and returns the job list', async () => {
        const jobs = [
            {
                id: 1,
                projectId: 7,
                projectName: 'Interview',
                kind: 'mp4_landscape',
                status: 'done',
                progress: 100,
                outputUrl: '/api/projects/7/export-jobs/1/download',
                error: null,
                createdAt: '2026-03-05T14:30:00Z',
            },
        ];
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: true, json: async () => ({ jobs }) })),
        );

        await expect(loadExportQueue()).resolves.toEqual(jobs);
    });

    it('throws when the load fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 500 })),
        );
        await expect(loadExportQueue()).rejects.toThrow('export queue load failed: 500');
    });
});
