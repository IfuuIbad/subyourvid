import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EditorNotice } from './EditorPage';

describe('<EditorNotice>', () => {
    it('shows only the message and a back link with no onRetry', () => {
        const html = renderToString(<EditorNotice message="Project not found." />);
        expect(html).toContain('Project not found.');
        expect(html).not.toContain('data-boot-retry');
    });

    // F-15: a hung project fetch must fall back to a retryable error instead
    // of leaving the skeleton pulsing forever.
    it('shows a retry button when onRetry is given', () => {
        const html = renderToString(<EditorNotice message="This is taking longer than expected." onRetry={() => {}} />);
        expect(html).toContain('This is taking longer than expected.');
        expect(html).toContain('data-boot-retry');
        expect(html).toContain('Try again');
    });
});
