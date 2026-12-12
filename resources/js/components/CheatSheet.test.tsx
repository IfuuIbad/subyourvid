import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CheatSheet } from './CheatSheet';

describe('<CheatSheet>', () => {
    it('renders nothing when closed', () => {
        const html = renderToString(<CheatSheet open={false} onClose={() => {}} />);
        expect(html).toBe('');
    });

    // F-9: dismissing the first-run hint must not strand the happy path —
    // the cheat sheet carries its content so there is always a way back.
    it('includes a quick-start section with the first-run hint content', () => {
        const html = renderToString(<CheatSheet open onClose={() => {}} />);
        expect(html).toContain('data-quickstart');
        expect(html).toContain('Quick start');
        expect(html).toContain('1 — Upload a video · 2 — Auto-subtitle · 3 — Export');
        expect(html).toContain('Press ? for keyboard shortcuts');
    });

    it('offers to start the tour only when a handler is given', () => {
        expect(renderToString(<CheatSheet open onClose={() => {}} />)).not.toContain('data-tour-start');
        const html = renderToString(<CheatSheet open onClose={() => {}} onStartTour={() => {}} />);
        expect(html).toContain('data-tour-start');
        expect(html).toContain('Start tour');
    });
});
