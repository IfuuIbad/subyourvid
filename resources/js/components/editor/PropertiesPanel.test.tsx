import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PropertiesPanel } from './PropertiesPanel';
import { en } from '../../i18n/en';
import { type MessageKey } from '../../i18n';
import type { StyleScope } from '../../lib/styleScope';
import { builtinPresets, defaultTextStyle, type CuePlacement, type CueStyle } from '../../../../lib/style';
import { defaultSpeakers } from '../../../../lib/speakers';

const noop = () => {};

function panelHtml(
    scope: StyleScope = 'base',
    cueStyle?: CueStyle,
    selectedCue?: { speakerId?: number; placement?: CuePlacement },
    editingSpeakerId?: number | null,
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
            editingSpeakerId={editingSpeakerId}
            onEditSpeaker={noop}
            onSpeakerThemeChange={noop}
            canvasWidth={1080}
            canvasHeight={1920}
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
    it('renders the persistent scope toggle plus a scope echo on every remaining section', () => {
        const html = panelHtml();
        expect(html).toContain('data-scope-toggle');
        expect(html).toContain('data-scope="base"');
        expect(html).toContain('data-scope="cue"');
        // More, transitions, effects each echo the scope (style/colors/align/position are
        // flattened into the literal layout and no longer individually collapsible).
        expect(html.match(/data-scope-echo/g)?.length, 'echo chips').toBe(3);
    });

    it('shows the clear-override button only in the cue scope, disabled without an override', () => {
        expect(panelHtml('base')).not.toContain('data-scope-clear');
        const cleared = panelHtml('cue');
        expect(cleared).toContain('data-scope-clear');
        expect(cleared).toContain('disabled=""');
        expect(panelHtml('cue', { italic: true })).toContain('data-scope-clear');
    });

    it('gains a speaker scope button, disabled with a tooltip until the selected cue has a speaker', () => {
        const html = panelHtml('base');
        expect(html).toContain('data-scope="speaker"');
        expect(html).toContain(en['properties.scope.speakerDisabled']);
        const withSpeaker = panelHtml('base', undefined, { speakerId: 1 });
        expect(withSpeaker).not.toContain(en['properties.scope.speakerDisabled']);
    });

    it('marks the active scope chip as pressed, per scope', () => {
        const speakers = defaultSpeakers();
        const classesFor = (html: string, scope: string) =>
            html.match(new RegExp(`data-scope="${scope}"[^>]*class="([^"]*)"`))?.[1] ?? '';
        expect(classesFor(panelHtml('base'), 'base')).toContain('bg-accent-subtle');
        expect(classesFor(panelHtml('base'), 'cue')).not.toContain('bg-accent-subtle');
        expect(classesFor(panelHtml('cue'), 'cue')).toContain('bg-accent-subtle');
        const speakerHtml = panelHtml('speaker', undefined, { speakerId: speakers[1].id }, speakers[1].id);
        expect(classesFor(speakerHtml, 'speaker')).toContain('bg-accent-subtle');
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

describe('<PropertiesPanel> alignment picker', () => {
    it('renders a dot-grid button for each of the 9 \\an positions with its aria-label unchanged', () => {
        const html = panelHtml();
        const positions = [
            'TopLeft',
            'TopCenter',
            'TopRight',
            'MiddleLeft',
            'MiddleCenter',
            'MiddleRight',
            'BottomLeft',
            'BottomCenter',
            'BottomRight',
        ] as const;
        expect(html).toContain('data-alignment-picker');
        for (const entry of positions) {
            expect(html, entry).toContain(`data-align="${entry}"`);
            expect(html, entry).toContain(`aria-label="${en[`properties.align.${entry}` as MessageKey]}"`);
        }
    });

    it('marks BottomCenter (the default alignment) as the active button', () => {
        const html = panelHtml();
        const match = html.match(/data-align="BottomCenter"[^>]*class="([^"]*)"/);
        expect(match?.[1]).toContain('bg-accent/15');
    });
});

describe('<PropertiesPanel> cue speaker and placement', () => {
    it('renders a speaker chip per speaker, pressed for the assigned one, plus the five placement buttons', () => {
        const speakers = defaultSpeakers();
        const html = panelHtml('cue', undefined, { speakerId: speakers[1].id });
        for (const speaker of speakers) {
            const pressed = speaker.id === speakers[1].id;
            expect(html, speaker.name).toContain(`data-speaker-chip="${speaker.id}" aria-pressed="${pressed}"`);
            expect(html, speaker.name).toContain(speaker.name);
        }
        expect(html).toContain('data-placement-picker');
        for (const placement of ['center', 'top', 'bottom', 'leftSmall', 'rightSmall']) {
            expect(html, placement).toContain(`data-placement="${placement}"`);
        }
    });

    it('hides the cue section without a selection', () => {
        expect(panelHtml('cue')).not.toContain('data-speaker-chip');
        expect(panelHtml('cue')).not.toContain('data-placement-picker');
    });
});

describe('<PropertiesPanel> tabs', () => {
    it('renders a Gaya/Efek/Transform tablist with Gaya active by default, all three panels present', () => {
        const html = panelHtml();
        expect(html).toContain('role="tablist"');
        expect(html).toContain('id="properties-tab-style" aria-selected="true"');
        expect(html).toContain('id="properties-tab-effects" aria-selected="false"');
        expect(html).toContain('id="properties-tab-transform" aria-selected="false"');
        expect(html).toContain('id="properties-tabpanel-style"');
        expect(html).toContain('id="properties-tabpanel-effects"');
        expect(html).toContain('id="properties-tabpanel-transform"');
        // Only the inactive panels carry `hidden`; the active (style) panel does not.
        expect(html.match(/id="properties-tabpanel-style"[^>]*>/)?.[0]).not.toContain('hidden');
        expect(html.match(/id="properties-tabpanel-effects"[^>]*>/)?.[0]).toContain('hidden');
        expect(html.match(/id="properties-tabpanel-transform"[^>]*>/)?.[0]).toContain('hidden');
    });
});

describe('<PropertiesPanel> position', () => {
    it('shows blank X/Y fields and a disabled reset button without an override', () => {
        const html = panelHtml('cue', {});
        expect(html).toContain(en['properties.position']);
        const resetDisabled = html.match(/data-position-reset[^>]*disabled=""/);
        expect(resetDisabled).not.toBeNull();
    });

    it('shows the override ratio as literal canvas pixels and enables reset', () => {
        const html = panelHtml('cue', { position: { x: 0.2, y: 0.8 } });
        // canvasWidth=1080, canvasHeight=1920 (per panelHtml's test props).
        expect(html).toContain('value="216"');
        expect(html).toContain('value="1536"');
        expect(html.match(/data-position-reset[^>]*disabled=""/)).toBeNull();
    });
});
