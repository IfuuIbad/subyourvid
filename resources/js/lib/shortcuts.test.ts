import { describe, expect, it } from 'vitest';

import { matchShortcut, type KeyEventLike } from './shortcuts';

const body = { tagName: 'BODY' };
const textarea = { tagName: 'TEXTAREA' };
const input = { tagName: 'INPUT' };

function key(key: string, modifiers: Partial<KeyEventLike> = {}): KeyEventLike {
    return { key, target: body, ...modifiers };
}

describe('matchShortcut', () => {
    it('resolves plain keys, modifier combos and aliases', () => {
        expect(matchShortcut(key('s'))?.id).toBe('cue.split');
        expect(matchShortcut(key('d', { ctrlKey: true, shiftKey: true }))?.id).toBe('cue.split');
        expect(matchShortcut(key('z', { ctrlKey: true }))?.id).toBe('edit.undo');
        expect(matchShortcut(key('y', { ctrlKey: true }))?.id).toBe('edit.redo');
        expect(matchShortcut(key('z', { ctrlKey: true, shiftKey: true }))?.id).toBe('edit.redo');
    });

    it('maps Backspace to the delete shortcut outside text fields', () => {
        expect(matchShortcut(key('Delete'))?.id).toBe('cue.delete');
        expect(matchShortcut(key('Backspace'))?.id).toBe('cue.delete');
    });

    it('ignores Backspace/Del shortcuts while typing in a textarea or input', () => {
        expect(matchShortcut({ key: 'Delete', target: textarea })).toBeNull();
        expect(matchShortcut({ key: 'Backspace', target: textarea })).toBeNull();
        expect(matchShortcut({ key: 'Delete', target: input })).toBeNull();
        expect(matchShortcut({ key: 'Backspace', target: input })).toBeNull();
    });

    it('ignores every shortcut while typing, including split and undo', () => {
        expect(matchShortcut({ key: 's', target: textarea })).toBeNull();
        expect(matchShortcut({ key: 'z', ctrlKey: true, target: textarea })).toBeNull();
        expect(matchShortcut({ key: ' ', target: { tagName: 'INPUT', isContentEditable: false } })).toBeNull();
        expect(matchShortcut({ key: 's', target: { tagName: 'DIV', isContentEditable: true } })).toBeNull();
    });

    it('matches shift-produced symbols and the space key', () => {
        expect(matchShortcut(key('?', { shiftKey: true }))?.id).toBe('help.toggle-cheatsheet');
        expect(matchShortcut(key('+', { shiftKey: true }))?.id).toBe('timeline.zoom-in');
        expect(matchShortcut(key(' '))?.id).toBe('playback.toggle');
    });

    it('does not match letter shortcuts with an extra Shift', () => {
        expect(matchShortcut(key('S', { shiftKey: true }))).toBeNull();
        expect(matchShortcut(key('i', { altKey: true, shiftKey: true }))).toBeNull();
    });

    it('distinguishes frame step from ten-frame step by Shift', () => {
        expect(matchShortcut(key('ArrowLeft'))?.id).toBe('playback.frame-back');
        expect(matchShortcut(key('ArrowLeft', { shiftKey: true }))?.id).toBe('playback.frame-back-10');
        expect(matchShortcut(key('PageUp'))?.id).toBe('playback.frame-back');
    });
});
