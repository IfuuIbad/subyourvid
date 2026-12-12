import { describe, expect, it } from 'vitest';

import { defaultScopeFor, nextScope, overridePositions } from './styleScope';
import type { Cue } from '../../../lib/subtitle';

function cue(id: number, style?: Cue['style']): Cue {
    return { id, startFrame: 0, endFrame: 10, text: 'x', style };
}

describe('scope defaulting rule', () => {
    it('defaults to the cue scope when a cue is selected and base when none is', () => {
        expect(defaultScopeFor(true)).toBe('cue');
        expect(defaultScopeFor(false)).toBe('base');
    });

    it('follows selection presence changes and keeps an explicit pick otherwise', () => {
        // Nothing selected -> a cue is selected: default flips to the item scope.
        expect(nextScope('base', false, true)).toBe('cue');
        // Cue selected -> nothing selected: default flips to all subtitles.
        expect(nextScope('cue', true, false)).toBe('base');
        // Switching between cues keeps the user's explicit pick.
        expect(nextScope('base', true, true)).toBe('base');
        expect(nextScope('cue', false, false)).toBe('cue');
    });

    it('keeps an explicit speaker pick sticky regardless of cue selection changes', () => {
        expect(nextScope('speaker', true, false)).toBe('speaker');
        expect(nextScope('speaker', false, true)).toBe('speaker');
        expect(nextScope('speaker', true, true)).toBe('speaker');
    });
});

describe('override-count warning math', () => {
    it('counts only cues with a non-empty override, as 1-based positions', () => {
        expect(overridePositions([])).toEqual([]);
        expect(overridePositions([cue(1), cue(2)])).toEqual([]);
        expect(overridePositions([cue(1), cue(2, { bold: true }), cue(3), cue(4, { fontSize: 20 })])).toEqual([2, 4]);
    });

    it('treats an empty override object as no override', () => {
        expect(overridePositions([cue(1, {}), cue(2, { italic: true })])).toEqual([2]);
    });
});
