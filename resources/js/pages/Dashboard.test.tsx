import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProjectThumbnail, StatusBadge } from './Dashboard';
import type { Project, ProjectStatus } from '../types/editor';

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
