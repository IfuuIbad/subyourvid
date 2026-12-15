import { afterEach, describe, expect, it, vi } from 'vitest';

import { freeProjectVideo, loadStorageUsage } from './storageApi';

describe('loadStorageUsage', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('fetches and returns the usage summary', async () => {
        const body = { totalBytes: 2048, projects: [{ id: 1, name: 'Clip', videoBytes: 2048, canFreeSpace: true }] };
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: true, json: async () => body })),
        );

        await expect(loadStorageUsage()).resolves.toEqual(body);
    });

    it('throws when the load fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 500 })),
        );
        await expect(loadStorageUsage()).rejects.toThrow('storage usage load failed: 500');
    });
});

describe('freeProjectVideo', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('DELETEs the project video', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, status: 204 }));
        vi.stubGlobal('fetch', fetchMock);

        await freeProjectVideo(3);

        expect(fetchMock).toHaveBeenCalledWith('/api/projects/3/video', { method: 'DELETE' });
    });

    it('throws when the project has no finished export yet', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 422 })),
        );
        await expect(freeProjectVideo(3)).rejects.toThrow('free video failed: 422');
    });
});
