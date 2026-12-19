import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SpeakersDialog } from './SpeakersDialog';
import { en } from '../../i18n/en';
import { defaultSpeakers, updateSpeaker } from '../../../../lib/speakers';
import { builtinPresets } from '../../../../lib/style';

const noop = () => {};

function renderDialog(speakers: ReturnType<typeof defaultSpeakers>) {
    return renderToString(
        <SpeakersDialog
            projectId={1}
            speakers={speakers}
            onChange={noop}
            onAssignCue={noop}
            onAssignAll={noop}
            selectedCueId={null}
            onClose={noop}
            onEditStyle={noop}
            mode="manual"
            onModeChange={noop}
            diarizeStatus={null}
            suggestedCount={0}
            onRunAuto={noop}
            onCancelAuto={noop}
            onAcceptAll={noop}
        />,
    );
}

describe('<SpeakersDialog> style jump', () => {
    it('renders a "Gaya" button per speaker row wired to onEditStyle', () => {
        const speakers = defaultSpeakers();
        const html = renderDialog(speakers);
        for (const speaker of speakers) {
            expect(html, `style button for speaker ${speaker.id}`).toContain(`data-speaker-style="${speaker.id}"`);
        }
        expect(html).toContain(en['speakers.style']);
        // Quick-pick theme select is relabeled, not removed.
        expect(html).toContain(en['speakers.theme']);
    });
});

describe('<SpeakersDialog> theme preview chips', () => {
    it('renders a preset chip per speaker row, one per preset, no plain <select>', () => {
        const speakers = defaultSpeakers();
        const html = renderDialog(speakers);
        const presets = builtinPresets();
        for (const speaker of speakers) {
            for (const preset of presets) {
                expect(html, `preset chip "${preset.id}" for speaker ${speaker.id}`).toContain(
                    `data-preset="${preset.id}"`,
                );
            }
            expect(html).toContain(`data-speaker-theme-none="${speaker.id}"`);
        }
        expect(html).not.toContain('<select');
    });

    it("marks the speaker's current preset chip as selected", () => {
        const presets = builtinPresets();
        const speakers = updateSpeaker(defaultSpeakers(), 1, { theme: { ...presets[0].style } });
        const html = renderDialog(speakers);
        const chipMarkup = html.slice(html.indexOf(`data-preset="${presets[0].id}"`) - 200);
        expect(chipMarkup.slice(0, 400)).toContain('border-accent');
    });

    it('shows a "custom" badge when the theme does not match any preset', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, {
            theme: { ...builtinPresets()[0].style, fontFamily: 'Comic Sans' },
        });
        const html = renderDialog(speakers);
        expect(html).toContain('data-speaker-theme-custom="1"');
        expect(html).toContain(en['speakers.themeCustom']);
    });
});

describe('<SpeakersDialog> avatar', () => {
    it('renders the 3 display-mode buttons per speaker row, defaulting to subtitle-only', () => {
        const speakers = defaultSpeakers();
        const html = renderDialog(speakers);
        for (const speaker of speakers) {
            for (const mode of ['subtitle', 'name', 'avatar']) {
                expect(html, `${mode} mode button for speaker ${speaker.id}`).toContain(
                    `data-speaker-avatar-mode-option="${speaker.id}-${mode}"`,
                );
            }
        }
        expect(html).toContain(en['speakers.avatar.mode.subtitle']);
    });

    it('hides position/size controls in the default subtitle-only mode', () => {
        const speakers = defaultSpeakers();
        const html = renderDialog(speakers);
        expect(html).not.toContain(`data-speaker-avatar-size="${speakers[0].id}"`);
    });

    it('shows position/size controls once a speaker is switched to name or avatar mode', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { displayMode: 'name' });
        const html = renderDialog(speakers);
        expect(html).toContain('data-speaker-avatar-size="1"');
        expect(html).toContain('data-speaker-avatar="1-x"');
        expect(html).toContain('data-speaker-avatar="1-y"');
        expect(html).toContain('data-speaker-avatar-reset="1"');
    });

    it('shows a remove-image button only once a speaker has an uploaded avatar', () => {
        const withAvatar = updateSpeaker(defaultSpeakers(), 1, { avatarPath: 'storage/app/projects/1/avatars/1.png' });
        expect(renderDialog(withAvatar)).toContain('data-speaker-avatar-remove="1"');
        expect(renderDialog(defaultSpeakers())).not.toContain('data-speaker-avatar-remove="1"');
    });
});

describe('<SpeakersDialog> cross-project speaker library', () => {
    it('renders a "save to library" button per speaker row', () => {
        const speakers = defaultSpeakers();
        const html = renderDialog(speakers);
        for (const speaker of speakers) {
            expect(html, `save-to-library button for speaker ${speaker.id}`).toContain(
                `data-speaker-save-to-library="${speaker.id}"`,
            );
        }
        expect(html).toContain(en['speakers.library.save']);
    });

    it('does not render the "choose from library" picker before the library has loaded (SSR never runs effects)', () => {
        const html = renderDialog(defaultSpeakers());
        expect(html).not.toContain('data-speaker-library-picker');
        expect(html).not.toContain('data-speaker-library-select');
    });
});
