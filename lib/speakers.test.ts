import { describe, expect, it } from 'vitest';

import {
    MAX_SPEAKERS,
    addSpeaker,
    assignSpeaker,
    cueTiers,
    defaultSpeakers,
    removeSpeaker,
    resolveCueStyle,
    speakerColorOf,
    speakerRows,
    speakerThemeOf,
    updateSpeaker,
} from './speakers';
import type { Cue } from './subtitle';
import { defaultTextStyle, type CueStyle } from './style';

function cue(id: number, startFrame: number, endFrame: number, extra: Partial<Cue> = {}): Cue {
    return { id, startFrame, endFrame, text: `cue ${id}`, ...extra };
}

describe('speaker rows', () => {
    it('defaults to two speakers named Pembicara A/B', () => {
        const speakers = defaultSpeakers();
        expect(speakers.map((speaker) => speaker.name)).toEqual(['Pembicara A', 'Pembicara B']);
    });

    it('a 2-speaker doc maps cues to 2 rows', () => {
        const speakers = defaultSpeakers();
        const cues = [cue(1, 0, 30, { speakerId: 1 }), cue(2, 30, 60, { speakerId: 2 })];
        const rows = speakerRows(speakers, cues);
        expect(rows.map((row) => row.speakerId)).toEqual([1, 2]);
    });

    it('unassigned cues add one unassigned row after the speakers', () => {
        const speakers = defaultSpeakers();
        const cues = [cue(1, 0, 30, { speakerId: 1 }), cue(2, 30, 60)];
        const rows = speakerRows(speakers, cues);
        expect(rows.map((row) => row.speakerId)).toEqual([1, 2, null]);
    });

    it('no speakers means no rows (legacy single track)', () => {
        expect(speakerRows([], [cue(1, 0, 30)])).toEqual([]);
    });

    it('bulk-assign writes the speaker to the targeted cues only', () => {
        const cues = assignSpeaker([cue(1, 0, 30), cue(2, 30, 60)], [2], 5);
        expect(cues[0].speakerId).toBeUndefined();
        expect(cues[1].speakerId).toBe(5);
    });
});

describe('speaker limits and edits', () => {
    it('add and remove enforce the 2..8 range', () => {
        let speakers = defaultSpeakers();
        for (let count = 2; count < MAX_SPEAKERS; count++) speakers = addSpeaker(speakers);
        expect(speakers).toHaveLength(MAX_SPEAKERS);
        expect(() => addSpeaker(speakers)).toThrow('at most 8');

        speakers = removeSpeaker(speakers, speakers[0].id);
        expect(speakers).toHaveLength(MAX_SPEAKERS - 1);
        while (speakers.length > 2) speakers = removeSpeaker(speakers, speakers[0].id);
        expect(() => removeSpeaker(speakers, speakers[0].id)).toThrow('at least 2');
    });

    it('remove rejects unknown speakers', () => {
        expect(() => removeSpeaker(defaultSpeakers(), 99)).toThrow('speaker 99 not found');
    });

    it('update renames, recolors and rethemes in place', () => {
        const theme: CueStyle = { fontSize: 64 };
        const speakers = updateSpeaker(defaultSpeakers(), 2, { name: 'Budi', color: '#123456', theme });
        expect(speakers[1]).toMatchObject({ id: 2, name: 'Budi', color: '#123456', theme });
        expect(speakers[0].name).toBe('Pembicara A');
    });
});

describe('per-speaker theme write-through', () => {
    const theme: CueStyle = { fontSize: 64, primaryColor: { red: 255, green: 0, blue: 0, alpha: 255 } };
    const base = defaultTextStyle();

    it('the speaker theme reaches its cues resolved style', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { theme });
        const style = resolveCueStyle(undefined, speakerThemeOf(speakers, 1), base);
        expect(style.fontSize).toBe(64);
        expect(style.primaryColor).toEqual({ red: 255, green: 0, blue: 0, alpha: 255 });
    });

    it('a per-cue override wins over the speaker theme', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { theme });
        const style = resolveCueStyle({ fontSize: 30 }, speakerThemeOf(speakers, 1), base);
        expect(style.fontSize).toBe(30);
        expect(style.primaryColor).toEqual({ red: 255, green: 0, blue: 0, alpha: 255 });
    });

    it('clearing the cue override falls back to the speaker theme', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { theme });
        const cleared = resolveCueStyle(undefined, speakerThemeOf(speakers, 1), base);
        expect(cleared.fontSize).toBe(64);
    });

    it('cues without a speaker keep the base theme', () => {
        const speakers = defaultSpeakers();
        const style = resolveCueStyle(undefined, speakerThemeOf(speakers, undefined), base);
        expect(style.fontSize).toBe(base.fontSize);
    });
});

describe('speaker color write-through', () => {
    const base = defaultTextStyle();

    it('the speaker color reaches its cues when the speaker has no theme', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { color: '#ff0000' });
        const style = resolveCueStyle(undefined, speakerThemeOf(speakers, 1), base, speakerColorOf(speakers, 1));
        expect(style.primaryColor).toEqual({ red: 255, green: 0, blue: 0, alpha: 255 });
    });

    it("the speaker theme's primary color wins over the speaker color", () => {
        const theme: CueStyle = { primaryColor: { red: 0, green: 0, blue: 255, alpha: 255 } };
        const speakers = updateSpeaker(defaultSpeakers(), 1, { color: '#ff0000', theme });
        const style = resolveCueStyle(undefined, speakerThemeOf(speakers, 1), base, speakerColorOf(speakers, 1));
        expect(style.primaryColor).toEqual({ red: 0, green: 0, blue: 255, alpha: 255 });
    });

    it('a per-cue override wins over the speaker color', () => {
        const speakers = updateSpeaker(defaultSpeakers(), 1, { color: '#ff0000' });
        const override: CueStyle = { primaryColor: { red: 0, green: 255, blue: 0, alpha: 255 } };
        const style = resolveCueStyle(override, speakerThemeOf(speakers, 1), base, speakerColorOf(speakers, 1));
        expect(style.primaryColor).toEqual({ red: 0, green: 255, blue: 0, alpha: 255 });
    });
});

describe('overlap tiers', () => {
    it('a stacked pair tiers the later cue', () => {
        const tiers = cueTiers([cue(1, 0, 60), cue(2, 30, 90)]);
        expect(tiers).toEqual({ 1: 0, 2: 1 });
    });

    it('three-way overlap stacks 0/1/2 and disjoint cues stay primary', () => {
        const tiers = cueTiers([cue(1, 0, 90), cue(2, 30, 60), cue(3, 45, 120), cue(4, 200, 230)]);
        expect(tiers).toEqual({ 1: 0, 2: 1, 3: 2, 4: 0 });
    });

    it('tiers follow (startFrame, id) order even when ids are not sequential', () => {
        const tiers = cueTiers([cue(9, 30, 90), cue(3, 0, 60)]);
        expect(tiers).toEqual({ 3: 0, 9: 1 });
    });
});
