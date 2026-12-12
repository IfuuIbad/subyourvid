import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CueListPanel } from './CueListPanel';
import { defaultSpeakers } from '../../../../lib/speakers';
import type { Cue } from '../../../../lib/subtitle';
import type { DetectionMode } from '../../../../lib/diarization';

const noop = () => {};

function cue(id: number, patch: Partial<Cue> = {}): Cue {
    return { id, startFrame: id * 30, endFrame: id * 30 + 30, text: `cue ${id}`, ...patch };
}

function panelHtml(cues: Cue[], speakerMode: DetectionMode, speakers = defaultSpeakers()): string {
    return renderToString(
        <CueListPanel
            cues={cues}
            speakers={speakers}
            speakerMode={speakerMode}
            fps={{ numerator: 30, denominator: 1 }}
            playheadFrame={0}
            selectedCueId={null}
            activeCueId={null}
            overlapIds={new Set()}
            cueStyles={{}}
            saveState="idle"
            onRetrySave={noop}
            onSelect={noop}
            onEditText={noop}
            onAdd={noop}
            onClearStyle={noop}
            onInsertBefore={noop}
            onInsertAfter={noop}
            autoEditId={null}
            onDuplicate={noop}
            onDelete={noop}
            onSplit={noop}
            onMerge={noop}
            onShiftAll={noop}
        />,
    );
}

// Discoverability hint: a cue with no speaker, under mode Manual, points at
// the drag-to-row / Alt+S ways to assign one.
describe('<CueListPanel> speaker hint', () => {
    it('shows the hint for an unlabeled cue in Manual mode', () => {
        const html = panelHtml([cue(1)], 'manual');
        expect(html).toContain('data-speaker-hint="1"');
        expect(html).toContain('Drag to a speaker row or press Alt+S');
    });

    it('hides the hint once the cue has a speaker', () => {
        const html = panelHtml([cue(1, { speakerId: 1 })], 'manual');
        expect(html).not.toContain('data-speaker-hint');
    });

    it('hides the hint in mode Otomatis (suggestions fill it instead)', () => {
        const html = panelHtml([cue(1)], 'auto');
        expect(html).not.toContain('data-speaker-hint');
    });

    it('hides the hint when the project has no speakers at all', () => {
        const html = panelHtml([cue(1)], 'manual', []);
        expect(html).not.toContain('data-speaker-hint');
    });
});
