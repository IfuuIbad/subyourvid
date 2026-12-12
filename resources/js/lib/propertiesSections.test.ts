import { describe, expect, it } from 'vitest';

import { SECTIONS_KEY, readOpenSections, saveOpenSections, type SectionId } from './propertiesSections';

function fakeStorage(initial: Record<string, string> = {}) {
    const data = new Map(Object.entries(initial));
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
    };
}

describe('propertiesSections', () => {
    it('defaults to Cue Props + Style open when nothing is stored', () => {
        const open = readOpenSections(fakeStorage());
        expect(open.has('cueProps')).toBe(true);
        expect(open.has('style')).toBe(true);
        expect(open.has('effects')).toBe(false);
    });

    it('persists and restores the open set across reads', () => {
        const storage = fakeStorage();
        const next = new Set<SectionId>(['style', 'colors', 'effects']);
        saveOpenSections(next, storage);
        expect(readOpenSections(storage)).toEqual(next);
    });

    it('stores the open set under a stable key', () => {
        const storage = fakeStorage();
        saveOpenSections(new Set<SectionId>(['align']), storage);
        expect(storage.getItem(SECTIONS_KEY)).toBe('["align"]');
    });

    it('falls back to the default on corrupt storage', () => {
        expect(readOpenSections(fakeStorage({ [SECTIONS_KEY]: '{not json' }))).toEqual(new Set(['cueProps', 'style']));
        expect(readOpenSections(null)).toEqual(new Set(['cueProps', 'style']));
    });
});
