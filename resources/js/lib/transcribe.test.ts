import { describe, expect, it } from 'vitest';

import { DOCUMENT_VERSION, newDoc, toJson, type SubtitleDoc } from '../../../lib/subtitle';
import {
    WHISPER_CHOICES,
    buildAcceptDoc,
    downloadCommand,
    isMissingModelError,
    openPhase,
    phaseOf,
    reviewRows,
    stageKey,
    startEnabled,
    type TranscribeStatus,
} from './transcribe';

const FPS = { numerator: 30, denominator: 1 };

function status(state: TranscribeStatus['state'], progress: number, error?: string): TranscribeStatus {
    return { state, progress, model: 'small', error };
}

describe('transcription state machine', () => {
    it('walks queued -> running -> done', () => {
        const phases = [status('queued', 0), status('running', 25), status('running', 85), status('done', 100)].map(
            phaseOf,
        );
        expect(phases).toEqual(['queued', 'running', 'running', 'review']);
    });

    it('routes a missing model error to the download prompt', () => {
        const failed = status('error', 100, 'whisper model `base` is not downloaded; run `model:download base`');
        expect(phaseOf(failed)).toBe('missing-model');
        expect(isMissingModelError(failed.error)).toBe(true);
    });

    it('routes any other failure to the retry state', () => {
        const failed = status('error', 100, 'whisper.cpp failed: boom');
        expect(phaseOf(failed)).toBe('failed');
        expect(isMissingModelError(failed.error)).toBe(false);
    });

    it('maps every phase to a stage text key', () => {
        expect(stageKey('queued')).toBe('transcribe.stage.queued');
        expect(stageKey('running')).toBe('transcribe.stage.running');
        expect(stageKey('review')).toBe('transcribe.stage.done');
        expect(stageKey('failed')).toBe('transcribe.stage.error');
        expect(stageKey('missing-model')).toBe('transcribe.stage.error');
    });
});

describe('re-attach after a refresh', () => {
    it('opens at the picker when the server has no job', () => {
        expect(openPhase(null)).toBe('pick');
        expect(startEnabled('pick', true)).toBe(true);
    });

    it('re-attaches to the same state machine the poller uses', () => {
        expect(openPhase(status('queued', 0))).toBe('queued');
        expect(openPhase(status('running', 42))).toBe('running');
        expect(openPhase(status('done', 100))).toBe('review');
    });

    it('re-attaches to the failure states', () => {
        expect(openPhase(status('error', 100, 'whisper.cpp failed: boom'))).toBe('failed');
        expect(
            openPhase(status('error', 100, 'whisper model `base` is not downloaded; run `model:download base`')),
        ).toBe('missing-model');
    });

    it('disables Start while the check is unresolved or a job is attached', () => {
        expect(startEnabled('pick', false)).toBe(false);
        for (const phase of ['starting', 'queued', 'running', 'review', 'failed', 'missing-model'] as const) {
            expect(startEnabled(phase, true)).toBe(false);
        }
    });
});

describe('model picker choices', () => {
    it('defaults to small and lists base and large with size/speed hints', () => {
        expect(WHISPER_CHOICES[0].model).toBe('small');
        expect(WHISPER_CHOICES.map((choice) => choice.model)).toEqual(['small', 'base', 'large-v3']);
        for (const choice of WHISPER_CHOICES) expect(choice.hintKey).toMatch(/^transcribe\.model\..+\.hint$/);
    });

    it('names the download command per model', () => {
        expect(downloadCommand('large-v3')).toBe('cargo run -- model:download large-v3');
    });
});

describe('accept flow', () => {
    function fixture(): SubtitleDoc {
        const doc = newDoc(FPS);
        doc.cues = [
            { id: 1, startFrame: 0, endFrame: 60, text: 'Hello there everyone' },
            { id: 2, startFrame: 75, endFrame: 123, text: 'Second line' },
            { id: 3, startFrame: 130, endFrame: 180, text: 'Third line' },
        ];
        return doc;
    }

    it('starts with every generated cue included', () => {
        expect(reviewRows(fixture()).map((row) => row.included)).toEqual([true, true, true]);
    });

    it('builds the doc payload from included cues with inline edits applied', () => {
        const loaded = fixture();
        const rows = reviewRows(loaded).map((row) =>
            row.id === 2 ? { ...row, included: false } : row.id === 3 ? { ...row, text: 'Edited line' } : row,
        );
        const accepted = buildAcceptDoc(loaded, rows);

        expect(toJson(accepted)).toEqual({
            version: DOCUMENT_VERSION,
            fps: FPS,
            cues: [
                { id: 1, startFrame: 0, endFrame: 60, text: 'Hello there everyone' },
                { id: 3, startFrame: 130, endFrame: 180, text: 'Edited line' },
            ],
        });
    });

    it('accepting everything keeps the document untouched', () => {
        const loaded = fixture();
        const accepted = buildAcceptDoc(loaded, reviewRows(loaded));
        expect(toJson(accepted)).toEqual(toJson(loaded));
    });

    it('excluded cues never reach the payload even when edited', () => {
        const loaded = fixture();
        const rows = reviewRows(loaded).map((row) => ({ ...row, included: false, text: 'junk' }));
        expect(toJson(buildAcceptDoc(loaded, rows)).cues).toEqual([]);
    });
});
