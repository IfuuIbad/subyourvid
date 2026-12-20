// Editor keyboard dispatch: maps matched shortcuts to editor actions. Pure
// logic (no DOM) so the wiring in EditorPage stays a thin listener and the
// behavior is testable. Everything here is context-aware via matchShortcut:
// while typing in a field no shortcut fires.
import { matchShortcut, type KeyEventLike } from './shortcuts';

export type LayerEdge = 'in' | 'out';
export type Tool = 'select' | 'pan' | 'zoom';

export interface PlayerActions {
    togglePlay(): void;
    stepFrames(delta: number): void;
    seekToFrame(frame: number): void;
    seekToEnd(): void;
    shuttle(direction: 'back' | 'pause' | 'forward'): void;
}

export interface EditorKeyContext {
    player: PlayerActions;
    undo(): void;
    redo(): void;
    snapshot(): void;
    openExport(): void;
    openPalette(): void;
    toggleCheatSheet(): void;
    zoomBy(factor: number): void;
    setTool(tool: Tool): void;
    selectNextCue(): void;
    selectPrevCue(): void;
    /** Insert a new empty cue before/after the selected one (playhead when none). */
    insertCue(side: 'before' | 'after'): void;
    /** Cycle the selected cue's speaker (none -> A -> B -> ... -> none). */
    cycleSpeaker(): void;
    /** Open the 'Pembicara' speaker menu. */
    openSpeakers(): void;
    /** Split/delete/trim/move act on the selected layer: cue bar or segment bar. */
    splitSelected(): void;
    deleteSelected(): void;
    trimSelected(edge: LayerEdge): void;
    moveSelected(edge: LayerEdge): void;
}

/** Returns true when the event matched a shortcut and was consumed. */
export function handleEditorKey(event: KeyEventLike & { preventDefault?: () => void }, ctx: EditorKeyContext): boolean {
    const shortcut = matchShortcut(event);
    if (!shortcut) return false;
    event.preventDefault?.();

    switch (shortcut.id) {
        case 'help.toggle-cheatsheet':
            ctx.toggleCheatSheet();
            break;
        case 'help.command-palette':
            ctx.openPalette();
            break;
        case 'theme.toggle':
            // ThemeToggle owns this shortcut (it owns the theme state).
            break;
        case 'project.save':
            ctx.snapshot();
            break;
        case 'project.export':
            ctx.openExport();
            break;
        case 'edit.undo':
            ctx.undo();
            break;
        case 'edit.redo':
            ctx.redo();
            break;
        case 'cue.split':
            ctx.splitSelected();
            break;
        case 'cue.delete':
            ctx.deleteSelected();
            break;
        case 'cue.set-in':
            ctx.trimSelected('in');
            break;
        case 'cue.set-out':
            ctx.trimSelected('out');
            break;
        case 'cue.move-in':
            ctx.moveSelected('in');
            break;
        case 'cue.move-out':
            ctx.moveSelected('out');
            break;
        case 'cue.next':
            ctx.selectNextCue();
            break;
        case 'cue.prev':
            ctx.selectPrevCue();
            break;
        case 'cue.insert-before':
            ctx.insertCue('before');
            break;
        case 'cue.insert-after':
            ctx.insertCue('after');
            break;
        case 'cue.speaker-cycle':
            ctx.cycleSpeaker();
            break;
        case 'speaker.menu':
            ctx.openSpeakers();
            break;
        case 'playback.toggle':
            ctx.player.togglePlay();
            break;
        case 'playback.shuttle-back':
            ctx.player.shuttle('back');
            break;
        case 'playback.shuttle-pause':
            ctx.player.shuttle('pause');
            break;
        case 'playback.shuttle-forward':
            ctx.player.shuttle('forward');
            break;
        case 'playback.frame-back':
            ctx.player.stepFrames(-1);
            break;
        case 'playback.frame-forward':
            ctx.player.stepFrames(1);
            break;
        case 'playback.frame-back-10':
            ctx.player.stepFrames(-10);
            break;
        case 'playback.frame-forward-10':
            ctx.player.stepFrames(10);
            break;
        case 'playback.to-start':
            ctx.player.seekToFrame(0);
            break;
        case 'playback.to-end':
            ctx.player.seekToEnd();
            break;
        case 'timeline.zoom-in':
            ctx.zoomBy(1.5);
            break;
        case 'timeline.zoom-out':
            ctx.zoomBy(1 / 1.5);
            break;
        case 'tool.select':
            ctx.setTool('select');
            break;
        case 'tool.pan':
            ctx.setTool('pan');
            break;
        case 'tool.zoom':
            ctx.setTool('zoom');
            break;
    }
    return true;
}
