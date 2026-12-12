import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CommandPalette } from './CommandPalette';

const noop = () => {};

describe('<CommandPalette>', () => {
    it('renders every command with its label and a stable data attribute', () => {
        const html = renderToString(
            <CommandPalette
                onClose={noop}
                commands={[
                    { id: 'undo', label: 'Undo', run: noop },
                    { id: 'export', label: 'Export', run: noop },
                ]}
            />,
        );

        expect(html).toContain('role="dialog"');
        expect(html).toContain('data-palette-input');
        expect(html).toContain('data-palette-command="undo"');
        expect(html).toContain('data-palette-command="export"');
        expect(html).toContain('>Undo<');
        expect(html).toContain('>Export<');
    });

    it('shows the empty state when there are no commands to list', () => {
        const html = renderToString(<CommandPalette onClose={noop} commands={[]} />);
        expect(html).not.toContain('data-palette-command');
    });
});
