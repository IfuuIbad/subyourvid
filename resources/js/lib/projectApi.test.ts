import { describe, expect, it } from 'vitest';

import { toProject, type ProjectPayload } from './projectApi';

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
