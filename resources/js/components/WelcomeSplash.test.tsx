import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { WelcomeSplash } from './WelcomeSplash';

const noop = () => {};

describe('<WelcomeSplash>', () => {
    it('shows the tagline and the upload/tour actions, but not "open last" without a project', () => {
        const html = renderToString(
            <WelcomeSplash hasProject={false} onUpload={noop} onStartTour={noop} onOpenLast={noop} onSkip={noop} />,
        );
        expect(html).toContain('data-welcome-splash');
        expect(html).toContain('data-welcome-upload');
        expect(html).toContain('data-welcome-tour');
        expect(html).not.toContain('data-welcome-last');
    });

    it('shows "open last project" once a project exists', () => {
        const html = renderToString(
            <WelcomeSplash hasProject onUpload={noop} onStartTour={noop} onOpenLast={noop} onSkip={noop} />,
        );
        expect(html).toContain('data-welcome-last');
    });
});
