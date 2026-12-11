import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PropertiesPanel } from './PropertiesPanel';
import { en } from '../../i18n/en';
import { type MessageKey } from '../../i18n';
import { builtinPresets, defaultTextStyle, type CuePlacement, type CueStyle } from '../../../../lib/style';
import { defaultSpeakers } from '../../../../lib/speakers';

const noop = () => {};

function panelHtml(
    scope: 'base' | 'cue' = 'base',
    cueStyle?: CueStyle,
    selectedCue?: { speakerId?: number; placement?: CuePlacement },
): string {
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
            speakers={defaultSpeakers()}
            selectedCue={selectedCue}
            onCueSpeaker={noop}
            onCuePlacement={noop}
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

describe('<PropertiesPanel> cue speaker and placement', () => {
    it('renders the speaker dropdown and the five placement buttons for a selected cue', () => {
        const html = panelHtml('cue', undefined, { speakerId: 2 });
        expect(html).toContain('data-speaker-select');
        for (const speaker of defaultSpeakers()) {
            expect(html, speaker.name).toContain(speaker.name);
        }
        expect(html).toContain('data-placement-picker');
        for (const placement of ['center', 'top', 'bottom', 'leftSmall', 'rightSmall']) {
            expect(html, placement).toContain(`data-placement="${placement}"`);
        }
    });

    it('hides the cue section without a selection', () => {
        expect(panelHtml('cue')).not.toContain('data-speaker-select');
        expect(panelHtml('cue')).not.toContain('data-placement-picker');
    });
});
