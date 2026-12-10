import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { applyPreset, PropertiesPanel } from './PropertiesPanel';
import { en } from '../../i18n/en';
import { type MessageKey } from '../../i18n';
import { builtinPresets, defaultTextStyle, resolve, type CueStyle, type TextStyle } from '../../../../lib/style';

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

describe('applyPreset behavior', () => {
    const shake = builtinPresets().find((preset) => preset.id === 'shake');
    const angry = builtinPresets().find((preset) => preset.id === 'angry');
    const base = (): TextStyle => ({ ...defaultTextStyle(), fontSize: 99 });
    const cue: CueStyle = { italic: true };

    it('base scope writes the preset into the base style, leaving cue overrides alone', () => {
        expect(shake).toBeDefined();
        const next = applyPreset('base', shake!, base(), cue);
        expect(next.base).toEqual(shake!.style);
        expect(next.cue).toEqual(cue);
    });

    it('cue scope writes full preset fields into the cue override, leaving base alone', () => {
        expect(angry).toBeDefined();
        const next = applyPreset('cue', angry!, base(), cue);
        expect(next.base).toEqual(base());
        expect(resolve(next.cue, base())).toEqual(angry!.style);
    });

    it('every catalog preset applies cleanly in both scopes', () => {
        for (const preset of builtinPresets()) {
            expect(applyPreset('base', preset, base(), undefined).base, preset.id).toEqual(preset.style);
            expect(resolve(applyPreset('cue', preset, base(), undefined).cue, base()), preset.id).toEqual(preset.style);
        }
    });
});
