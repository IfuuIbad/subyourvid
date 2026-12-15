import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { applyStartingStyle, ProjectThumbnail, StatusBadge } from './Dashboard';
import type { Project, ProjectStatus } from '../types/editor';
import { defaultTextStyle } from '../../../lib/style';

function project(patch: Partial<Project> = {}): Project {
    return {
        id: 1,
        name: 'Clip',
        fps: { numerator: 30, denominator: 1 },
        width: 1920,
        height: 1080,
        durationFrames: 300,
        videoSrc: '/api/projects/1/video',
        thumbnailSrc: '/api/projects/1/thumbnail',
        createdAt: '2026-12-12',
        status: 'ready',
        ...patch,
    };
}

describe('<ProjectThumbnail>', () => {
    it('renders the thumbnail image when the project has one', () => {
        const html = renderToString(<ProjectThumbnail project={project()} />);
        expect(html).toContain('<img');
        expect(html).toContain('/api/projects/1/thumbnail');
    });

    it('renders a placeholder when the project has no thumbnail', () => {
        const html = renderToString(<ProjectThumbnail project={project({ thumbnailSrc: null })} />);
        expect(html).not.toContain('<img');
        expect(html).toContain('<svg');
    });
});

describe('<StatusBadge>', () => {
    it.each<[ProjectStatus, string]>([
        ['draft', 'Draft'],
        ['transcribing', 'Transcribing'],
        ['ready', 'Ready'],
        ['exported', 'Exported'],
        ['failed', 'Failed'],
    ])('labels the %s status as %s', (status, label) => {
        expect(renderToString(<StatusBadge status={status} />)).toContain(label);
    });
});

describe('applyStartingStyle', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('merges the template base style into the fetched document before writing it back', async () => {
        const fetchMock = vi
            .fn()
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ version: 1, fps: { numerator: 30, denominator: 1 }, cues: [] }),
            })
            .mockResolvedValueOnce({ ok: true });
        vi.stubGlobal('fetch', fetchMock);
        const style = defaultTextStyle();

        await applyStartingStyle(7, style);

        expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/projects/7/subtitle');
        expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/projects/7/subtitle', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ version: 1, fps: { numerator: 30, denominator: 1 }, cues: [], baseStyle: style }),
        });
    });

    it('does not throw when the document fetch fails, so upload navigation still proceeds', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 500 })),
        );
        await expect(applyStartingStyle(7, defaultTextStyle())).resolves.toBeUndefined();
    });

    it('does not throw when the network itself fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => {
                throw new Error('offline');
            }),
        );
        await expect(applyStartingStyle(7, defaultTextStyle())).resolves.toBeUndefined();
    });
});
