import { describe, expect, it } from 'vitest';

import { keymap } from './keymap';
import { isTypingTarget } from './shortcuts';

describe('keymap', () => {
    it('keeps shortcut ids unique', () => {
        const ids = keymap.map((shortcut) => shortcut.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('covers the segment editing keys (split, delete, trim to playhead)', () => {
        const byId = new Map(keymap.map((shortcut) => [shortcut.id, shortcut]));
        expect(byId.get('cue.split')?.keys).toEqual(['Ctrl', 'Shift', 'D']);
        expect(byId.get('cue.split')?.alias).toContain('S');
        expect(byId.get('cue.delete')?.keys).toContain('Delete');
        expect(byId.get('cue.set-in')?.alias).toEqual(['Alt', '[']);
        expect(byId.get('cue.set-out')?.alias).toEqual(['Alt', ']']);
    });
});

describe('keymap context rule', () => {
    it('ignores shortcuts while typing in inputs, textareas, selects or contenteditable', () => {
        expect(isTypingTarget({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
        expect(isTypingTarget({ tagName: 'TEXTAREA' } as unknown as EventTarget)).toBe(true);
        expect(isTypingTarget({ tagName: 'SELECT' } as unknown as EventTarget)).toBe(true);
        expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget)).toBe(true);
    });

    it('allows shortcuts on regular elements and when there is no target', () => {
        expect(isTypingTarget({ tagName: 'DIV' } as unknown as EventTarget)).toBe(false);
        expect(isTypingTarget({ tagName: 'BUTTON' } as unknown as EventTarget)).toBe(false);
        expect(isTypingTarget(null)).toBe(false);
    });
});
