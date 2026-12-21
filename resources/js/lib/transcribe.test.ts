import { describe, expect, it } from 'vitest';

import { DOCUMENT_VERSION, newDoc, toJson, type SubtitleDoc } from '../../../lib/subtitle';
import type { DiarizeStatus } from '../../../lib/diarization';
import {
    DEVICE_CHOICES,
    FROZEN_MS,
    LANGUAGE_CHOICES,
    STUCK_MS,
    WHISPER_CHOICES,
    shouldAutoChain,
    audioDurationLabel,
    buildAcceptDoc,
    canRetryDownload,
    clampThreshold,
    defaultNoise,
    detectingDone,
    downloadCommand,
    downloadPhase,
    downloadPercent,
    estimatePercent,
    estimateRemainingSecs,
    etaSeconds,
    formatDuration,
    formatMegabytes,
    formatSpeed,
    isCustomNoise,
    isFrozen,
    isMissingModelError,
    isStuck,
    languageLabelKey,
    openPhase,
    phaseLabelKey,
    phaseOf,
    progressDisplay,
    reviewRows,
    shouldAutoTranscribe,
    stageKey,
    startBody,
    startEnabled,
    uninstallBlockedReason,
    type DownloadProgress,
    type ModelStatus,
    type NoiseSettings,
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

// Auto-chain: accepting the transcript under mode Otomatis chains into auto
// speaker detection instead of closing; mode Manual keeps today's behavior.
describe('auto-chain trigger matrix (mode x completion)', () => {
    function diarize(state: DiarizeStatus['state']): DiarizeStatus {
        return { state, progress: state === 'running' ? 50 : 100 };
    }

    it('chains into speaker detection only for a completed run in Otomatis', () => {
        expect(shouldAutoChain('auto', 'done')).toBe(true);
    });

    it('never chains in Manual, whatever the run state', () => {
        for (const state of ['queued', 'running', 'done', 'error'] as const) {
            expect(shouldAutoChain('manual', state)).toBe(false);
        }
    });

    it('never chains before the transcription is done', () => {
        for (const state of ['queued', 'running', 'error'] as const) {
            expect(shouldAutoChain('auto', state)).toBe(false);
        }
    });

    it('an unknown run state (older server) never chains', () => {
        expect(shouldAutoChain('auto', undefined)).toBe(false);
        expect(shouldAutoChain('manual', undefined)).toBe(false);
    });

    it('stays open while the chained run is queued or running', () => {
        expect(detectingDone(null)).toBe(false);
        expect(detectingDone(diarize('queued'))).toBe(false);
        expect(detectingDone(diarize('running'))).toBe(false);
    });

    it('closes once the chained run reaches a terminal state', () => {
        expect(detectingDone(diarize('done'))).toBe(true);
        expect(detectingDone(diarize('error'))).toBe(true);
        expect(detectingDone(diarize('cancelled'))).toBe(true);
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
    it('lists small, base, and large in speed order with size/speed hints', () => {
        expect(WHISPER_CHOICES.map((choice) => choice.model)).toEqual(['small', 'base', 'large-v3']);
        for (const choice of WHISPER_CHOICES) expect(choice.hintKey).toMatch(/^transcribe\.model\..+\.hint$/);
    });

    it('names the download command per model', () => {
        expect(downloadCommand('large-v3')).toBe('cargo run -- model:download large-v3');
    });
});

describe('device picker choices', () => {
    it('lists gpu before cpu, each with a device label key', () => {
        expect(DEVICE_CHOICES.map((choice) => choice.device)).toEqual(['gpu', 'cpu']);
        for (const choice of DEVICE_CHOICES) expect(choice.labelKey).toMatch(/^transcribe\.device\./);
    });
});

describe('language picker choices', () => {
    it('defaults to auto and lists Indonesia and English', () => {
        expect(LANGUAGE_CHOICES[0].language).toBe('auto');
        expect(LANGUAGE_CHOICES.map((choice) => choice.language)).toEqual(['auto', 'id', 'en']);
        for (const choice of LANGUAGE_CHOICES) expect(choice.labelKey).toMatch(/^transcribe\.language\./);
    });

    it('builds the start request args from the picked model and language', () => {
        expect(startBody('small', 'id', defaultNoise(), 'gpu', '')).toEqual({
            model: 'small',
            language: 'id',
            device: 'gpu',
            ...defaultNoise(),
        });
        expect(startBody('base', 'auto', defaultNoise(), 'cpu', '')).toEqual({
            model: 'base',
            language: 'auto',
            device: 'cpu',
            ...defaultNoise(),
        });
    });

    it('includes trimmed keywords in the start body, omitting them when blank', () => {
        expect(startBody('small', 'id', defaultNoise(), 'gpu', '  SuperVOOC, GadgetGaul  ')).toEqual({
            model: 'small',
            language: 'id',
            device: 'gpu',
            keywords: 'SuperVOOC, GadgetGaul',
            ...defaultNoise(),
        });
        expect(startBody('small', 'id', defaultNoise(), 'gpu', '   ')).toEqual({
            model: 'small',
            language: 'id',
            device: 'gpu',
            ...defaultNoise(),
        });
    });

    it('maps the run language to a label key, falling back to auto', () => {
        expect(languageLabelKey('auto')).toBe('transcribe.language.auto');
        expect(languageLabelKey('id')).toBe('transcribe.language.id');
        expect(languageLabelKey('en')).toBe('transcribe.language.en');
        expect(languageLabelKey(undefined)).toBe('transcribe.language.auto');
        expect(languageLabelKey('fr')).toBe('transcribe.language.auto');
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

describe('live progress display', () => {
    function phased(phase: TranscribeStatus['phase'], progress: number): TranscribeStatus {
        return { state: 'running', progress, model: 'small', phase };
    }

    it('labels each pipeline phase and falls back to the coarse stage text', () => {
        expect(phaseLabelKey(phased('extracting', 3), 'running')).toBe('transcribe.phase.extracting');
        expect(phaseLabelKey(phased('transcribing', 43), 'running')).toBe('transcribe.phase.transcribing');
        expect(phaseLabelKey(phased('parsing', 97), 'running')).toBe('transcribe.phase.parsing');
        expect(phaseLabelKey(status('running', 25), 'running')).toBe('transcribe.stage.running');
        expect(phaseLabelKey(null, 'queued')).toBe('transcribe.stage.queued');
    });

    it('flags a bar frozen for 60 seconds', () => {
        expect(isFrozen(1_000, 1_000 + FROZEN_MS - 1)).toBe(false);
        expect(isFrozen(1_000, 1_000 + FROZEN_MS)).toBe(true);
        expect(isFrozen(1_000, 1_000 + FROZEN_MS + 5_000)).toBe(true);
    });

    it('estimates percent from elapsed time over audio duration, capped below 100', () => {
        expect(estimatePercent(0, 60)).toBe(0);
        expect(estimatePercent(45, 60)).toBe(50); // 45 / (60 * 1.5)
        expect(estimatePercent(90, 60)).toBe(99); // would be 100: clamped to 99, it's a guess
        expect(estimatePercent(45, 0)).toBe(0);
    });

    it('estimates remaining seconds from elapsed time over audio duration', () => {
        expect(estimateRemainingSecs(45, 60)).toBe(45); // 60*1.5 - 45
        expect(estimateRemainingSecs(200, 60)).toBe(0); // never negative
        expect(estimateRemainingSecs(45, 0)).toBeNull();
    });

    it('reports audio duration labels, folding away unknown durations', () => {
        expect(audioDurationLabel(522)).toBe('8m 42s');
        expect(audioDurationLabel(0)).toBeNull();
        expect(audioDurationLabel(undefined)).toBeNull();
        expect(audioDurationLabel(null)).toBeNull();
    });

    describe('progressDisplay', () => {
        const withTiming = (status: TranscribeStatus, startedAtMs: number, audioDurationSecs: number) => ({
            ...status,
            startedAtMs,
            audioDurationSecs,
        });

        it("shows whisper's own live percent while the transcribing phase is fresh", () => {
            const samples = [
                { at: 0, progress: 20 },
                { at: 10_000, progress: 40 },
            ];
            const display = progressDisplay(withTiming(phased('transcribing', 40), 0, 60), samples, 10_000, 15_000);
            expect(display).toEqual({ percent: 40, estimated: false, etaSeconds: etaSeconds(samples, 40) });
        });

        it('falls back to the elapsed/duration estimate once the live percent goes stale', () => {
            const now = 70_000;
            const lastProgressAt = now - FROZEN_MS; // frozen right at the threshold
            const display = progressDisplay(withTiming(phased('transcribing', 40), 0, 60), [], lastProgressAt, now);
            expect(display).toEqual({
                percent: estimatePercent(70, 60),
                estimated: true,
                etaSeconds: estimateRemainingSecs(70, 60),
            });
        });

        it('estimates through phases whisper never reports a percent for', () => {
            const display = progressDisplay(withTiming(phased('extracting', 0), 0, 60), [], 0, 30_000);
            expect(display).toEqual({
                percent: estimatePercent(30, 60),
                estimated: true,
                etaSeconds: estimateRemainingSecs(30, 60),
            });
        });

        it('falls back to the last real percent when no audio duration is known', () => {
            const display = progressDisplay(phased('extracting', 5), [], 0, 30_000);
            expect(display).toEqual({ percent: 5, estimated: false, etaSeconds: null });
        });

        it('shows nothing once the run is no longer queued or running', () => {
            expect(progressDisplay(status('done', 100), [], 0, 0)).toBeNull();
            expect(progressDisplay(null, [], 0, 0)).toBeNull();
        });

        it('never fakes a climbing estimate while still queued, however long the wait', () => {
            // A dead worker can leave a job queued for hours; the real bug
            // this guards was reported as "status says queued, UI says 99%".
            const display = progressDisplay(withTiming(status('queued', 0), 0, 60), [], 0, 7 * 60 * 60 * 1000);
            expect(display).toEqual({ percent: 0, estimated: false, etaSeconds: null });
        });
    });

    describe('isStuck', () => {
        it('flags no progress at all for 2 minutes', () => {
            expect(isStuck(1_000, 1_000 + STUCK_MS - 1)).toBe(false);
            expect(isStuck(1_000, 1_000 + STUCK_MS)).toBe(true);
        });
    });

    it('estimates the remaining time from the rolling progress rate', () => {
        const samples = [
            { at: 0, progress: 20 },
            { at: 10_000, progress: 30 },
            { at: 20_000, progress: 40 },
        ];
        expect(etaSeconds(samples, 40)).toBe(60);
        expect(etaSeconds(samples, 100)).toBeNull();
        expect(etaSeconds([{ at: 0, progress: 40 }], 40)).toBeNull();
        expect(
            etaSeconds(
                [
                    { at: 0, progress: 40 },
                    { at: 10_000, progress: 40 },
                ],
                40,
            ),
        ).toBeNull();
    });

    it('formats durations for the eta and elapsed labels', () => {
        expect(formatDuration(7)).toBe('7s');
        expect(formatDuration(125)).toBe('2m 05s');
        expect(formatDuration(3_720)).toBe('1h 2m');
    });
});

function download(state: DownloadProgress['state'], downloaded = 0, total = 1000): DownloadProgress {
    return {
        state,
        bytesDownloaded: downloaded,
        bytesTotal: total,
        bytesPerSecond: 500,
        etaSeconds: state === 'downloading' ? 1 : null,
    };
}

describe('model download progress mapping', () => {
    it('maps bytes to a clamped percent', () => {
        expect(downloadPercent(download('downloading', 250, 1000))).toBe(25);
        expect(downloadPercent(download('downloading', 0, 1000))).toBe(0);
        expect(downloadPercent(download('downloading', 5000, 1000))).toBe(100);
        expect(downloadPercent(download('downloading', 250, 0))).toBe(0);
        expect(downloadPercent(null)).toBe(0);
        expect(downloadPercent(undefined)).toBe(0);
    });

    it('formats byte counts and speeds for the row labels', () => {
        expect(formatMegabytes(470_000_000)).toBe('470.0 MB');
        expect(formatMegabytes(3_200_000_000)).toBe('3.2 GB');
        expect(formatSpeed(2_500_000)).toBe('2.5 MB/s');
    });
});

describe('model download state machine', () => {
    it('walks idle -> downloading -> done and auto-transcribes', () => {
        const states: DownloadProgress['state'][] = ['cancelled', 'downloading', 'installed'];
        const phases = states.map((state) => downloadPhase(download(state)));
        expect(phases).toEqual(['idle', 'downloading', 'done']);
        expect(shouldAutoTranscribe(phases[2], 'small', 'small')).toBe(true);
    });

    it('never auto-transcribes for a model the user did not request', () => {
        expect(shouldAutoTranscribe('done', 'small', 'large-v3')).toBe(false);
        expect(shouldAutoTranscribe('done', null, 'small')).toBe(false);
        expect(shouldAutoTranscribe('downloading', 'small', 'small')).toBe(false);
    });

    it('keeps a failed download retryable and shows no auto-start', () => {
        expect(downloadPhase(download('error'))).toBe('error');
        expect(canRetryDownload('error')).toBe(true);
        expect(canRetryDownload('downloading')).toBe(false);
        expect(canRetryDownload('idle')).toBe(false);
        expect(canRetryDownload('done')).toBe(false);
        expect(shouldAutoTranscribe('error', 'small', 'small')).toBe(false);
    });

    it('maps an empty state to idle', () => {
        expect(downloadPhase(null)).toBe('idle');
        expect(downloadPhase(undefined)).toBe('idle');
    });
});

function modelStatus(patch: Partial<ModelStatus> = {}): ModelStatus {
    return {
        name: 'large-v3',
        installed: true,
        downloading: false,
        progress: null,
        sizeBytes: 3_000_000_000,
        default: false,
        ...patch,
    };
}

describe('uninstallBlockedReason', () => {
    it('blocks a model mid-download', () => {
        const model = modelStatus({ progress: download('downloading') });
        expect(uninstallBlockedReason(model, [model])).toBe('downloading');
    });

    it('blocks the default model when no other model is installed', () => {
        const model = modelStatus({ default: true });
        expect(uninstallBlockedReason(model, [model])).toBe('lastDefault');
    });

    it('allows uninstalling the default when another model is installed', () => {
        const model = modelStatus({ name: 'large-v3', default: true });
        const other = modelStatus({ name: 'small', default: false });
        expect(uninstallBlockedReason(model, [model, other])).toBeNull();
    });

    it('allows uninstalling a non-default model', () => {
        const model = modelStatus({ default: false });
        expect(uninstallBlockedReason(model, [model])).toBeNull();
    });
});

describe('noise settings', () => {
    it('defaults to VAD on with whisper threshold defaults and denoise off', () => {
        expect(defaultNoise()).toEqual({
            vadEnabled: true,
            vadThreshold: 0.5,
            noSpeechThreshold: 0.6,
            denoise: false,
        });
    });

    it('carries every noise knob through the start body', () => {
        const noise: NoiseSettings = {
            vadEnabled: false,
            vadThreshold: 0.25,
            noSpeechThreshold: 0.8,
            denoise: true,
        };
        expect(startBody('small', 'id', noise, 'gpu', '')).toEqual({
            model: 'small',
            language: 'id',
            device: 'gpu',
            ...noise,
        });
    });

    it('clamps slider values onto the 0..1 grid', () => {
        expect(clampThreshold(-0.2)).toBe(0);
        expect(clampThreshold(1.4)).toBe(1);
        expect(clampThreshold(0.35)).toBe(0.35);
    });

    it('is not custom at the defaults', () => {
        expect(isCustomNoise(defaultNoise())).toBe(false);
    });

    it('flags custom once any single knob moves off its default', () => {
        expect(isCustomNoise({ ...defaultNoise(), vadEnabled: false })).toBe(true);
        expect(isCustomNoise({ ...defaultNoise(), vadThreshold: 0.25 })).toBe(true);
        expect(isCustomNoise({ ...defaultNoise(), noSpeechThreshold: 0.8 })).toBe(true);
        expect(isCustomNoise({ ...defaultNoise(), denoise: true })).toBe(true);
    });
});
