import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FirstRunHint } from './FirstRunHint';

describe('<FirstRunHint>', () => {
    it('shows the happy path, the cheat-sheet hint and a dismiss button', () => {
        const html = renderToString(<FirstRunHint onDismiss={() => {}} />);

        expect(html).toContain('Quick start');
        expect(html).toContain('1 — Upload a video · 2 — Auto-subtitle · 3 — Export');
        expect(html).toContain('Press ? for keyboard shortcuts');
        expect(html).toContain('Got it');
    });
});
