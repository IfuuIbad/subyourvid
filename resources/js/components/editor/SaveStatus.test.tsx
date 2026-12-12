import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SaveStatus } from './SaveStatus';

describe('<SaveStatus>', () => {
    it('mirrors idle/saving/saved states with no toast', () => {
        for (const state of ['idle', 'saving', 'saved'] as const) {
            const html = renderToString(<SaveStatus state={state} onRetry={() => {}} />);
            expect(html).toContain(`data-save-indicator="${state}"`);
            expect(html).not.toContain('data-save-toast');
        }
    });

    // F-10: a save failure must surface as more than the cue-list chip — the
    // header mirror switches to an error dot/text and a toast with retry appears.
    it('shows an error indicator and a retry toast on save failure', () => {
        const html = renderToString(<SaveStatus state="error" onRetry={() => {}} />);
        expect(html).toContain('data-save-indicator="error"');
        expect(html).toContain('data-save-toast');
        expect(html).toContain('role="alert"');
        expect(html).toContain('Your latest edits are not saved yet.');
        expect(html).toContain('Try again');
    });
});
