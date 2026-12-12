import { describe, expect, it } from 'vitest';

import {
    acceptSpeakerSuggestions,
    applySpeakerSuggestions,
    canRunAuto,
    canStart,
    isBusy,
    loadDetectionMode,
    saveDetectionMode,
    speakerCountNeeded,
    stepOf,
    suggestedCueIds,
    type DiarizeSegment,
} from './diarization';
import { assignSpeaker, defaultSpeakers } from './speakers';
import type { Cue } from './subtitle';
import type { Fps } from './time';

const fps: Fps = { numerator: 30, denominator: 1 };

function cue(id: number, startFrame: number, endFrame: number, patch: Partial<Cue> = {}): Cue {
    return { id, startFrame, endFrame, text: `cue ${id}`, ...patch };
}

const speakers = defaultSpeakers(); // ids 1 (A) and 2 (B)

describe('detection mode state machine', () => {
    it('starts idle and walks queued -> running -> done', () => {
        expect(stepOf(undefined)).toBe('idle');
        expect(stepOf({ state: 'queued', progress: 0 })).toBe('queued');
        expect(stepOf({ state: 'running', progress: 45, phase: 'diarizing' })).toBe('running');
        expect(stepOf({ state: 'done', progress: 100, segments: [] })).toBe('done');
        expect(stepOf({ state: 'error', progress: 100, error: 'boom' })).toBe('error');
        expect(stepOf({ state: 'cancelled', progress: 100 })).toBe('cancelled');
    });

    it('blocks starting while a run is queued or running', () => {
        expect(isBusy('queued')).toBe(true);
        expect(isBusy('running')).toBe(true);
        expect(canStart('running')).toBe(false);
        expect(canStart('done')).toBe(true);
        expect(canStart('error')).toBe(true);
        expect(canStart('cancelled')).toBe(true);
        expect(canStart('idle')).toBe(true);
    });

    it('offers the run button only in the auto mode', () => {
        expect(canRunAuto('manual', 'idle')).toBe(false);
        expect(canRunAuto('auto', 'idle')).toBe(true);
        expect(canRunAuto('auto', 'done')).toBe(true);
        expect(canRunAuto('auto', 'running')).toBe(false);
    });
});

describe('suggestion flags', () => {
    const segments: DiarizeSegment[] = [
        { start: 0, end: 1, speaker: 0 },
        { start: 1, end: 2, speaker: 1 },
    ];

    it('fills unlabeled cues from the most overlapping segment and flags them', () => {
        const cues = [cue(1, 0, 30), cue(2, 30, 60)];
        const next = applySpeakerSuggestions(cues, segments, fps, speakers);
        expect(next.map((entry) => entry.speakerId)).toEqual([1, 2]);
        expect(next.every((entry) => entry.speakerSuggested === true)).toBe(true);
    });

    it('picks the segment with the largest overlap, not the first match', () => {
        const cues = [cue(1, 27, 36)]; // 0.9s-1.2s straddles the boundary
        const next = applySpeakerSuggestions(cues, segments, fps, speakers);
        expect(next[0].speakerId).toBe(2); // 0.2s in segment 2 beats 0.1s in segment 1
    });

    it('leaves cues outside every segment unlabeled', () => {
        const cues = [cue(1, 60, 90)]; // 2s-3s, past the last segment
        const next = applySpeakerSuggestions(cues, segments, fps, speakers);
        expect(next[0].speakerId).toBeUndefined();
        expect(next[0].speakerSuggested).toBeUndefined();
    });

    it('ignores speaker indexes beyond the roster instead of inventing rows', () => {
        const cues = [cue(1, 0, 30)];
        const next = applySpeakerSuggestions(cues, [{ start: 0, end: 1, speaker: 7 }], fps, speakers);
        expect(next[0].speakerId).toBeUndefined();
    });

    it('counts the speaker rows the segments need', () => {
        expect(speakerCountNeeded([])).toBe(0);
        expect(speakerCountNeeded(segments)).toBe(2);
        expect(speakerCountNeeded([{ start: 0, end: 1, speaker: 4 }])).toBe(5);
    });

    it('accept-all keeps the labels but clears the review flags', () => {
        const cues = applySpeakerSuggestions([cue(1, 0, 30), cue(2, 30, 60)], segments, fps, speakers);
        expect(suggestedCueIds(cues)).toEqual([1, 2]);
        const accepted = acceptSpeakerSuggestions(cues);
        expect(accepted.map((entry) => entry.speakerId)).toEqual([1, 2]);
        expect(suggestedCueIds(accepted)).toEqual([]);
    });
});

describe('clobber rules', () => {
    const segments: DiarizeSegment[] = [{ start: 0, end: 2, speaker: 1 }];

    it('never overwrites a manual label unless force is checked', () => {
        const cues = [cue(1, 0, 30, { speakerId: 2 })];
        const next = applySpeakerSuggestions(cues, segments, fps, speakers);
        expect(next[0].speakerId).toBe(2);
        expect(next[0].speakerSuggested).toBeUndefined();
    });

    it('paksa ulang relabels manual cues too, as suggestions', () => {
        const cues = [cue(1, 0, 30, { speakerId: 1 })]; // manual A, segment says B
        const next = applySpeakerSuggestions(cues, segments, fps, speakers, { force: true });
        expect(next[0].speakerId).toBe(2);
        expect(next[0].speakerSuggested).toBe(true);
    });

    it('manual assignment clears the suggestion flag (user edits win)', () => {
        const cues = applySpeakerSuggestions([cue(1, 0, 30)], segments, fps, speakers);
        expect(cues[0].speakerSuggested).toBe(true);
        const manual = assignSpeaker(cues, [1], 2);
        expect(manual[0].speakerId).toBe(2);
        expect(manual[0].speakerSuggested).toBeUndefined();
    });

    it('unassigning a suggested cue rejects the suggestion', () => {
        const cues = applySpeakerSuggestions([cue(1, 0, 30)], segments, fps, speakers);
        const rejected = assignSpeaker(cues, [1], undefined);
        expect(rejected[0].speakerId).toBeUndefined();
        expect(rejected[0].speakerSuggested).toBeUndefined();
    });
});

function fakeStorage(): { getItem(key: string): string | null; setItem(key: string, value: string): void } {
    const data = new Map<string, string>();
    return {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => data.set(key, value),
    };
}

describe('detection mode persistence', () => {
    it('defaults to manual when nothing was saved', () => {
        expect(loadDetectionMode(1, fakeStorage())).toBe('manual');
        expect(loadDetectionMode(1, null)).toBe('manual');
    });

    it('round-trips the saved mode, scoped per project', () => {
        const storage = fakeStorage();
        saveDetectionMode(1, 'auto', storage);
        expect(loadDetectionMode(1, storage)).toBe('auto');
        expect(loadDetectionMode(2, storage)).toBe('manual');
    });
});
