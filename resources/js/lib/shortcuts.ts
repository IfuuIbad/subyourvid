// Shortcut matching: resolves a key event against the keymap. Context rule:
// while typing in an input/textarea/contenteditable, no shortcuts fire (so
// Backspace edits text instead of deleting cues).
import { isTypingTarget, keymap, type Shortcut } from './keymap';

export interface KeyEventLike {
    key: string;
    ctrlKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
    metaKey?: boolean;
    target?: unknown;
}

export { isTypingTarget };

interface Combo {
    key: string;
    ctrl: boolean;
    shift: boolean;
    alt: boolean;
    meta: boolean;
}

function parseCombo(keys: string[]): Combo {
    const combo: Combo = { key: '', ctrl: false, shift: false, alt: false, meta: false };
    for (const entry of keys) {
        if (entry === 'Ctrl') combo.ctrl = true;
        else if (entry === 'Shift') combo.shift = true;
        else if (entry === 'Alt') combo.alt = true;
        else if (entry === 'Meta') combo.meta = true;
        else combo.key = entry;
    }
    return combo;
}

function normalizeKey(key: string): string {
    if (key === ' ') return 'Space';
    // Mac keyboards label the cue-delete key Backspace; treat it as Delete.
    if (key === 'Backspace') return 'Delete';
    return key;
}

function comboMatches(keys: string[], event: KeyEventLike): boolean {
    const combo = parseCombo(keys);
    if (normalizeKey(event.key).toLowerCase() !== combo.key.toLowerCase()) return false;
    if (combo.ctrl !== !!event.ctrlKey || combo.alt !== !!event.altKey || combo.meta !== !!event.metaKey) return false;
    // Symbols like '?' and '+' often need Shift to type; only require exact
    // Shift state for keys that are not shift-produced symbols.
    const shiftProduced = combo.key.length === 1 && !/[a-z0-9]/i.test(combo.key);
    return combo.shift === !!event.shiftKey || (shiftProduced && !combo.shift);
}

function shortcutMatches(shortcut: Shortcut, event: KeyEventLike): boolean {
    return comboMatches(shortcut.keys, event) || (shortcut.alias != null && comboMatches(shortcut.alias, event));
}

export function matchShortcut(event: KeyEventLike, shortcuts: Shortcut[] = keymap): Shortcut | null {
    if (isTypingTarget(event.target)) return null;
    for (const shortcut of shortcuts) {
        if (shortcutMatches(shortcut, event)) return shortcut;
    }
    return null;
}
