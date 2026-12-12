// Speaker rows: document-level speakers (2..8, default Pembicara A/B) with a
// per-speaker theme bundle and a timeline row each. Mirrors the Rust model in
// src/support/subtitle/document.rs (`Speaker`); the ops here are editor-side.
// Theme semantics: assigning a theme to a speaker writes through to its cues'
// rendering, per-cue overrides win, and clearing an override falls back to the
// speaker theme (see `resolveCueStyle`).

import { type Cue, type Speaker } from './subtitle';
import { resolve, rgbaFromHex, type CueStyle, type TextStyle } from './style';

export const MIN_SPEAKERS = 2;
export const MAX_SPEAKERS = 8;

/** Row/bar colors for new speakers, in creation order. */
export const SPEAKER_COLORS = [
    '#60a5fa',
    '#f472b6',
    '#34d399',
    '#fbbf24',
    '#a78bfa',
    '#fb7185',
    '#22d3ee',
    '#f97316',
] as const;

export function defaultSpeakers(): Speaker[] {
    return [
        { id: 1, name: 'Pembicara A', color: SPEAKER_COLORS[0] },
        { id: 2, name: 'Pembicara B', color: SPEAKER_COLORS[1] },
    ];
}

export function addSpeaker(speakers: Speaker[]): Speaker[] {
    if (speakers.length >= MAX_SPEAKERS) {
        throw new Error(`a document can hold at most ${MAX_SPEAKERS} speakers`);
    }
    const id = speakers.reduce((max, speaker) => Math.max(max, speaker.id), 0) + 1;
    const name = `Pembicara ${String.fromCharCode(64 + speakers.length + 1)}`;
    return [...speakers, { id, name, color: SPEAKER_COLORS[speakers.length % SPEAKER_COLORS.length] }];
}

export function removeSpeaker(speakers: Speaker[], id: number): Speaker[] {
    if (!speakers.some((speaker) => speaker.id === id)) {
        throw new Error(`speaker ${id} not found`);
    }
    if (speakers.length <= MIN_SPEAKERS) {
        throw new Error(`a document needs at least ${MIN_SPEAKERS} speakers`);
    }
    return speakers.filter((speaker) => speaker.id !== id);
}

/** Rename/recolor/retheme a speaker in place of the old list. */
export function updateSpeaker(speakers: Speaker[], id: number, patch: Partial<Omit<Speaker, 'id'>>): Speaker[] {
    if (!speakers.some((speaker) => speaker.id === id)) {
        throw new Error(`speaker ${id} not found`);
    }
    return speakers.map((speaker) => (speaker.id === id ? { ...speaker, ...patch } : speaker));
}

/**
 * Bulk-assign cues to a speaker (undefined = unassign). A manual assignment
 * always wins: it clears any pending auto-detection suggestion flag.
 */
export function assignSpeaker(cues: Cue[], ids: readonly number[], speakerId: number | undefined): Cue[] {
    const targets = new Set(ids);
    return cues.map((cue) => (targets.has(cue.id) ? { ...cue, speakerId, speakerSuggested: undefined } : cue));
}

export interface SpeakerRow {
    speakerId: number | null;
    name: string;
    color: string;
}

/**
 * Timeline rows: one per speaker, plus a trailing unassigned row only when a
 * cue references no (or an unknown) speaker. Empty speakers = legacy single
 * track (the caller renders one anonymous row).
 */
export function speakerRows(speakers: Speaker[], cues: Array<{ speakerId?: number }>): SpeakerRow[] {
    if (speakers.length === 0) return [];
    const rows: SpeakerRow[] = speakers.map((speaker) => ({
        speakerId: speaker.id,
        name: speaker.name,
        color: speaker.color,
    }));
    const known = new Set(speakers.map((speaker) => speaker.id));
    if (cues.some((cue) => cue.speakerId == null || !known.has(cue.speakerId))) {
        rows.push({ speakerId: null, name: '', color: '#9ca3af' });
    }
    return rows;
}

/**
 * Overlap tier per cue: how many earlier cues overlap it. Tiers stack in the
 * preview and the burned ASS (ass.rs `cue_tiers`) — keep the rule identical.
 */
export function cueTiers(cues: Array<{ id: number; startFrame: number; endFrame: number }>): Record<number, number> {
    const sorted = [...cues].sort((a, b) => a.startFrame - b.startFrame || a.id - b.id);
    const tiers: Record<number, number> = {};
    sorted.forEach((cue, index) => {
        let tier = 0;
        for (let earlier = 0; earlier < index; earlier++) {
            if (sorted[earlier].endFrame > cue.startFrame) tier++;
        }
        tiers[cue.id] = tier;
    });
    return tiers;
}

/**
 * Style chain: base <- speaker color <- speaker theme <- per-cue override. The
 * speaker color/theme write through to its cues' rendering; a per-cue override
 * wins; clearing the override falls back to the speaker theme/color.
 */
export function resolveCueStyle(
    cueStyle: CueStyle | undefined,
    speakerTheme: CueStyle | undefined,
    base: TextStyle,
    speakerColor?: string,
): TextStyle {
    const colorResolved = speakerColor
        ? { ...base, primaryColor: rgbaFromHex(speakerColor) ?? base.primaryColor }
        : base;
    const speakerResolved = speakerTheme ? resolve(speakerTheme, colorResolved) : colorResolved;
    return cueStyle ? resolve(cueStyle, speakerResolved) : speakerResolved;
}

/** Theme of the cue's speaker, if any. */
export function speakerThemeOf(speakers: Speaker[] | undefined, speakerId: number | undefined): CueStyle | undefined {
    if (!speakers || speakerId == null) return undefined;
    return speakers.find((speaker) => speaker.id === speakerId)?.theme;
}

/** Roster color of the cue's speaker, if any. */
export function speakerColorOf(speakers: Speaker[] | undefined, speakerId: number | undefined): string | undefined {
    if (!speakers || speakerId == null) return undefined;
    return speakers.find((speaker) => speaker.id === speakerId)?.color;
}
