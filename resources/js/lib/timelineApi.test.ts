import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadTimeline, saveTimeline } from './timelineApi';
import { fromSegments } from '../../../lib/timeline';

const ok = (body: unknown) => ({
    ok: true,
    status: 200,
    json: async () => body,
    text: async () => JSON.stringify(body),
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('loadTimeline', () => {
    it('GETs the project timeline and rebuilds the TS mirror', async () => {
        const fetchMock = vi.fn(async () =>
            ok({
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 75 },
                    { id: 2, sourceIn: 150, sourceOut: 300 },
                ],
                totalFrames: 225,
            }),
        );
        vi.stubGlobal('fetch', fetchMock);

        const timeline = await loadTimeline(8);

        expect(fetchMock).toHaveBeenCalledWith('/api/projects/8/timeline');
        expect(timeline.segments).toEqual([
            { id: 1, sourceIn: 0, sourceOut: 75 },
            { id: 2, sourceIn: 150, sourceOut: 300 },
        ]);
        expect(timeline.nextId).toBe(3);
    });

    it('throws when the load fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 500, text: async () => 'boom' })),
        );
        await expect(loadTimeline(8)).rejects.toThrow('timeline load failed: 500');
    });
});

describe('saveTimeline', () => {
    it('PUTs the whole cut list as camelCase segments', async () => {
        const fetchMock = vi.fn(async () => ok({ segments: [], totalFrames: 0 }));
        vi.stubGlobal('fetch', fetchMock);
        const timeline = fromSegments([
            { id: 1, sourceIn: 0, sourceOut: 75 },
            { id: 2, sourceIn: 150, sourceOut: 300 },
        ]);

        await saveTimeline(8, timeline);

        expect(fetchMock).toHaveBeenCalledWith('/api/projects/8/timeline', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                segments: [
                    { id: 1, sourceIn: 0, sourceOut: 75 },
                    { id: 2, sourceIn: 150, sourceOut: 300 },
                ],
            }),
        });
    });

    it('throws with the server error text when the save is rejected', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 422, text: async () => '{"errors":{"segments":["overlap"]}}' })),
        );
        const timeline = fromSegments([{ id: 1, sourceIn: 0, sourceOut: 75 }]);

        await expect(saveTimeline(8, timeline)).rejects.toThrow('timeline save failed: 422');
    });
});
