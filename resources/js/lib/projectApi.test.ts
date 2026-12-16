import { afterEach, describe, expect, it, vi } from 'vitest';

import { deleteProject, duplicateProject, loadProjects, toProject, type ProjectPayload } from './projectApi';

function payload(patch: Partial<ProjectPayload> = {}): ProjectPayload {
    return {
        id: 7,
        name: 'fixture25',
        fps: { numerator: 25, denominator: 1 },
        width: 320,
        height: 240,
        durationFrames: 150,
        videoUrl: '/api/projects/7/video',
        thumbnailUrl: '/api/projects/7/thumbnail',
        createdAt: '2026-12-09T10:36:12.123456Z',
        status: 'ready',
        ...patch,
    };
}

describe('toProject', () => {
    it('maps probe fields and keeps fps exact', () => {
        const project = toProject(payload());
        expect(project.id).toBe(7);
        expect(project.fps).toEqual({ numerator: 25, denominator: 1 });
        expect(project.width).toBe(320);
        expect(project.height).toBe(240);
        expect(project.durationFrames).toBe(150);
        expect(project.videoSrc).toBe('/api/projects/7/video');
        expect(project.thumbnailSrc).toBe('/api/projects/7/thumbnail');
    });

    it('passes through a null thumbnail for projects without one', () => {
        expect(toProject(payload({ thumbnailUrl: null })).thumbnailSrc).toBeNull();
    });

    it('trims createdAt to the date-only form the UI displays', () => {
        expect(toProject(payload()).createdAt).toBe('2026-12-09');
    });

    it('passes through the server-derived status badge', () => {
        expect(toProject(payload({ status: 'transcribing' })).status).toBe('transcribing');
    });

    it('rejects an invalid fps instead of inventing one', () => {
        expect(() => toProject(payload({ fps: { numerator: 0, denominator: 1 } }))).toThrow(/invalid fps/);
    });
});

describe('loadProjects', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('fetches the unfiltered list with no query', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ projects: [] }) }));
        vi.stubGlobal('fetch', fetchMock);

        await loadProjects();

        expect(fetchMock).toHaveBeenCalledWith('/api/projects');
    });

    it('sends a trimmed, encoded q param when searching', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ projects: [] }) }));
        vi.stubGlobal('fetch', fetchMock);

        await loadProjects('  jelly fish  ');

        expect(fetchMock).toHaveBeenCalledWith('/api/projects?q=jelly%20fish');
    });

    it('skips the q param for an empty or whitespace-only search', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ projects: [] }) }));
        vi.stubGlobal('fetch', fetchMock);

        await loadProjects('   ');

        expect(fetchMock).toHaveBeenCalledWith('/api/projects');
    });
});

describe('deleteProject', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('DELETEs the project', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, status: 204 }));
        vi.stubGlobal('fetch', fetchMock);

        await deleteProject(7);

        expect(fetchMock).toHaveBeenCalledWith('/api/projects/7', { method: 'DELETE' });
    });

    it('throws when the delete fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 404 })),
        );
        await expect(deleteProject(7)).rejects.toThrow('project delete failed: 404');
    });
});

describe('duplicateProject', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('POSTs to the duplicate endpoint and returns the new project', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ id: 8, name: 'clip copy' }) }));
        vi.stubGlobal('fetch', fetchMock);

        await expect(duplicateProject(7)).resolves.toEqual({ id: 8, name: 'clip copy' });

        expect(fetchMock).toHaveBeenCalledWith('/api/projects/7/duplicate', { method: 'POST' });
    });

    it('throws when the duplicate fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 422 })),
        );
        await expect(duplicateProject(7)).rejects.toThrow('project duplicate failed: 422');
    });
});
