// Single source of truth for every shortcut in the app.
// The cheat-sheet overlay renders this list; shortcut behavior is wired per id.
// Display strings live in the i18n dictionaries: group labels under
// `keymap.group.*`, descriptions under `shortcut.<id>`. `keys` is the primary
// combo; `alias` lists equivalent keys (rendered as "/" alternatives).

export type ShortcutGroup = 'global' | 'project' | 'edit' | 'cues' | 'playback' | 'timeline';

export interface Shortcut {
    id: string;
    keys: string[];
    alias?: string[];
    group: ShortcutGroup;
}

export const keymap: Shortcut[] = [
    { id: 'help.toggle-cheatsheet', keys: ['?'], group: 'global' },
    { id: 'help.command-palette', keys: ['Ctrl', 'K'], group: 'global' },
    { id: 'theme.toggle', keys: ['Ctrl', 'Shift', 'L'], group: 'global' },
    { id: 'project.save', keys: ['Ctrl', 'S'], group: 'project' },
    { id: 'project.export', keys: ['Ctrl', 'E'], group: 'project' },
    { id: 'edit.undo', keys: ['Ctrl', 'Z'], group: 'edit' },
    { id: 'edit.redo', keys: ['Ctrl', 'Shift', 'Z'], alias: ['Ctrl', 'Y'], group: 'edit' },
    // Layer ops act on the selected bar: a cue bar or a video segment bar.
    { id: 'cue.split', keys: ['Ctrl', 'Shift', 'D'], alias: ['S'], group: 'cues' },
    { id: 'cue.delete', keys: ['Delete'], group: 'cues' },
    { id: 'cue.set-in', keys: ['I'], alias: ['Alt', '['], group: 'cues' },
    { id: 'cue.set-out', keys: ['O'], alias: ['Alt', ']'], group: 'cues' },
    { id: 'cue.move-in', keys: ['['], group: 'cues' },
    { id: 'cue.move-out', keys: [']'], group: 'cues' },
    { id: 'cue.next', keys: ['Alt', 'ArrowDown'], group: 'cues' },
    { id: 'cue.prev', keys: ['Alt', 'ArrowUp'], group: 'cues' },
    { id: 'cue.insert-before', keys: ['Alt', 'Enter'], group: 'cues' },
    { id: 'cue.insert-after', keys: ['Ctrl', 'Shift', 'Enter'], group: 'cues' },
    { id: 'cue.speaker-cycle', keys: ['Alt', 'S'], group: 'cues' },
    { id: 'speaker.menu', keys: ['P'], group: 'cues' },
    { id: 'playback.toggle', keys: ['Space'], group: 'playback' },
    { id: 'playback.shuttle-back', keys: ['J'], group: 'playback' },
    { id: 'playback.shuttle-pause', keys: ['K'], group: 'playback' },
    { id: 'playback.shuttle-forward', keys: ['L'], group: 'playback' },
    { id: 'playback.frame-back', keys: ['ArrowLeft'], alias: ['PageUp'], group: 'playback' },
    { id: 'playback.frame-forward', keys: ['ArrowRight'], alias: ['PageDown'], group: 'playback' },
    { id: 'playback.frame-back-10', keys: ['Shift', 'ArrowLeft'], group: 'playback' },
    { id: 'playback.frame-forward-10', keys: ['Shift', 'ArrowRight'], group: 'playback' },
    { id: 'playback.to-start', keys: ['Home'], group: 'playback' },
    { id: 'playback.to-end', keys: ['End'], group: 'playback' },
    { id: 'timeline.zoom-in', keys: ['+'], alias: ['Ctrl', '='], group: 'timeline' },
    { id: 'timeline.zoom-out', keys: ['-'], alias: ['Ctrl', '-'], group: 'timeline' },
    { id: 'tool.select', keys: ['V'], group: 'timeline' },
    { id: 'tool.pan', keys: ['H'], group: 'timeline' },
    { id: 'tool.zoom', keys: ['Z'], group: 'timeline' },
];

export function isTypingTarget(target: unknown): boolean {
    if (target == null || typeof target !== 'object') return false;
    const element = target as { tagName?: unknown; isContentEditable?: unknown };
    if (element.isContentEditable === true) return true;
    return (
        typeof element.tagName === 'string' && ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName.toUpperCase())
    );
}

// keymap is sorted by group, so groups stay in a stable, readable order.
export const keymapGroups: Array<{ group: ShortcutGroup; shortcuts: Shortcut[] }> = keymap.reduce(
    (groups, shortcut) => {
        const last = groups[groups.length - 1];
        if (last && last.group === shortcut.group) {
            last.shortcuts.push(shortcut);
        } else {
            groups.push({ group: shortcut.group, shortcuts: [shortcut] });
        }
        return groups;
    },
    [] as Array<{ group: ShortcutGroup; shortcuts: Shortcut[] }>,
);
