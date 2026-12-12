import { describe, expect, it, vi } from 'vitest';

import {
    clampSelection,
    filterCommands,
    handlePaletteKey,
    loadRecentCommandIds,
    recordRecentCommandId,
} from './commandPalette';

function fakeStorage(initial: Record<string, string> = {}) {
    const data = new Map(Object.entries(initial));
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
    };
}

const noop = () => {};
const commands = [
    { id: 'undo', label: 'Undo', run: noop },
    { id: 'redo', label: 'Redo', run: noop },
    { id: 'export', label: 'Export', run: noop },
    { id: 'speakers', label: 'Speakers', run: noop },
];

describe('filterCommands', () => {
    it('returns everything in list order for an empty query with no recent history', () => {
        expect(filterCommands(commands, '', []).map((c) => c.id)).toEqual(['undo', 'redo', 'export', 'speakers']);
    });

    it('puts recent commands first, most recent first, for an empty query', () => {
        expect(filterCommands(commands, '', ['export', 'undo']).map((c) => c.id)).toEqual([
            'export',
            'undo',
            'redo',
            'speakers',
        ]);
    });

    it('matches case-insensitive subsequences', () => {
        expect(filterCommands(commands, 'EXP', []).map((c) => c.id)).toEqual(['export']);
        expect(filterCommands(commands, 'rd', []).map((c) => c.id)).toEqual(['redo']);
    });

    it('excludes commands that do not match', () => {
        expect(filterCommands(commands, 'zzz', [])).toEqual([]);
    });

    it('ranks a tighter/earlier subsequence match above a looser one', () => {
        // 'spe' is a contiguous prefix of Speakers but only a scattered subsequence of Export.
        const result = filterCommands(
            [
                { id: 'export', label: 'Export', run: noop },
                { id: 'speakers', label: 'Speakers', run: noop },
            ],
            'spe',
            [],
        );
        expect(result.map((c) => c.id)).toEqual(['speakers']);
    });
});

describe('clampSelection', () => {
    it('wraps forward and backward around the list length', () => {
        expect(clampSelection(3, 3)).toBe(0);
        expect(clampSelection(-1, 3)).toBe(2);
        expect(clampSelection(1, 3)).toBe(1);
    });

    it('returns 0 for an empty list', () => {
        expect(clampSelection(5, 0)).toBe(0);
    });
});

describe('recent command history', () => {
    it('starts empty', () => {
        expect(loadRecentCommandIds(fakeStorage())).toEqual([]);
    });

    it('records most-recent-first and de-duplicates', () => {
        const storage = fakeStorage();
        recordRecentCommandId('undo', storage);
        recordRecentCommandId('export', storage);
        recordRecentCommandId('undo', storage);
        expect(loadRecentCommandIds(storage)).toEqual(['undo', 'export']);
    });

    it('caps history at 5 entries', () => {
        const storage = fakeStorage();
        for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) recordRecentCommandId(id, storage);
        expect(loadRecentCommandIds(storage)).toEqual(['f', 'e', 'd', 'c', 'b']);
    });

    it('treats a missing or corrupt value as no history', () => {
        expect(loadRecentCommandIds(null)).toEqual([]);
        expect(loadRecentCommandIds(fakeStorage({ 'subyourvid.palette.recent': 'not json' }))).toEqual([]);
    });
});

describe('handlePaletteKey', () => {
    const list = [
        { id: 'undo', label: 'Undo', run: noop },
        { id: 'redo', label: 'Redo', run: noop },
        { id: 'export', label: 'Export', run: noop },
    ];

    it('moves the active index forward and wraps', () => {
        expect(handlePaletteKey('ArrowDown', 0, list)).toEqual({ activeIndex: 1 });
        expect(handlePaletteKey('ArrowDown', 2, list)).toEqual({ activeIndex: 0 });
    });

    it('moves the active index backward and wraps', () => {
        expect(handlePaletteKey('ArrowUp', 1, list)).toEqual({ activeIndex: 0 });
        expect(handlePaletteKey('ArrowUp', 0, list)).toEqual({ activeIndex: 2 });
    });

    it('returns the highlighted command on Enter, nothing on an empty list', () => {
        expect(handlePaletteKey('Enter', 1, list)).toEqual({ ranCommand: list[1] });
        expect(handlePaletteKey('Enter', 0, [])).toEqual({});
    });

    it('ignores other keys', () => {
        expect(handlePaletteKey('a', 0, list)).toEqual({});
    });

    it('end-to-end: typing a filter then arrowing and Enter runs the mocked handler', () => {
        const runExport = vi.fn();
        const runSpeakers = vi.fn();
        const all = [
            { id: 'export', label: 'Export', run: runExport },
            { id: 'speakers', label: 'Speakers', run: runSpeakers },
        ];

        const visible = filterCommands(all, 's', loadRecentCommandIds(fakeStorage()));
        expect(visible.map((c) => c.id)).toEqual(['speakers']);

        const result = handlePaletteKey('Enter', 0, visible);
        result.ranCommand?.run();

        expect(runSpeakers).toHaveBeenCalledTimes(1);
        expect(runExport).not.toHaveBeenCalled();
    });
});
