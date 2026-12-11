import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PropertiesPanel } from './PropertiesPanel';
import { en } from '../../i18n/en';
import { type MessageKey } from '../../i18n';
import { builtinPresets, defaultTextStyle, type CueStyle } from '../../../../lib/style';

const noop = () => {};

function panelHtml(scope: 'base' | 'cue' = 'base', cueStyle?: CueStyle): string {
    return renderToString(
        <PropertiesPanel
            scope={scope}
            onScopeChange={noop}
            baseStyle={defaultTextStyle()}
            onBaseChange={noop}
            cueStyle={cueStyle}
            onCueChange={noop}
            onApplyTheme={noop}
            onImportCues={noop}
        />,
    );
}

describe('<PropertiesPanel> preset picker', () => {
    it('renders a chip with label and description for every catalog preset', () => {
        const html = panelHtml();
        for (const preset of builtinPresets()) {
            expect(html, `chip ${preset.id}`).toContain(`data-preset="${preset.id}"`);
            expect(html, `description ${preset.id}`).toContain(en[`preset.${preset.id}.desc` as MessageKey]);
            expect(html, `label ${preset.id}`).toContain(en[`preset.${preset.id}` as MessageKey]);
        }
    });
});

describe('<PropertiesPanel> scope control', () => {
    it('renders the persistent scope toggle plus a scope echo on every section', () => {
        const html = panelHtml();
        expect(html).toContain('data-scope-toggle');
        expect(html).toContain('data-scope="base"');
        expect(html).toContain('data-scope="cue"');
        // Compare with escape noise stripped: render escaping differs from the raw string.
        const words = (text: string) =>
            text
                .replace(/[^a-zA-Z]+/g, ' ')
                .split(' ')
                .filter((word) => word && word !== 'quot')
                .join(' ');
        expect(words(html)).toContain(words(en['properties.scope.hint']));
        // Style, templates, colors, align, transitions, effects each echo the scope.
        expect(html.match(/data-scope-echo/g)?.length, 'echo chips').toBe(6);
    });

    it('shows the clear-override button only in the cue scope, disabled without an override', () => {
        expect(panelHtml('base')).not.toContain('data-scope-clear');
        const cleared = panelHtml('cue');
        expect(cleared).toContain('data-scope-clear');
        expect(cleared).toContain('disabled=""');
        expect(panelHtml('cue', { italic: true })).toContain('data-scope-clear');
    });
});

describe('<PropertiesPanel> transition pickers', () => {
    it('renders in/out selects with every kind and a frames stepper per active side', () => {
        const html = panelHtml('cue', { inTransition: { kind: 'slideUp', durationFrames: 6 } });
        expect(html).toContain(en['properties.transitions']);
        expect(html).toContain('data-transition="in"');
        expect(html).toContain('data-transition="out"');
        for (const label of ['None', 'Fade', 'Slide up', 'Slide down', 'Wipe left', 'Zoom pop', 'Typewriter']) {
            expect(html, label).toContain(`>${label}</option>`);
        }
        // The stepper shows only for the active side (in = 6 frames).
        expect(html).toContain('value="6"');
        expect(html).toContain('aria-label="In Frames"');
        expect(html).not.toContain('aria-label="Out Frames"');
    });

    it('hides both steppers when no transition is set', () => {
        const html = panelHtml();
        expect(html).not.toContain('aria-label="In Frames"');
        expect(html).not.toContain('aria-label="Out Frames"');
    });
});
