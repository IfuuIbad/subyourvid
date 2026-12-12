import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { TourOverlay } from './TourOverlay';

describe('<TourOverlay>', () => {
    it('opens on the first step, centered, with Skip and Next visible', () => {
        const html = renderToString(<TourOverlay onClose={() => {}} />);
        expect(html).toContain('data-tour-step="upload"');
        expect(html).toContain('Upload a video');
        expect(html).toContain('data-tour-skip');
        expect(html).toContain('data-tour-next');
        expect(html).not.toContain('data-tour-prev'); // no Back on the first step
    });
});
