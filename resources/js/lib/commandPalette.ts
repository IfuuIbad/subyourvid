// Command palette: pure matching/ranking/recent-history logic, kept DOM-free
// so it is testable the same way as shortcuts.ts / editorKeys.ts. The React
// side (CommandPalette.tsx) only renders this and handles key events.

export interface PaletteCommand {
    id: string;
    label: string;
    run: () => void;
}

interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.localStorage;
}

const RECENT_KEY = 'subyourvid.palette.recent';
const MAX_RECENT = 5;

export function loadRecentCommandIds(storage: StorageLike | null = defaultStorage()): string[] {
    try {
        const parsed = JSON.parse(storage?.getItem(RECENT_KEY) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
        return [];
    }
}

export function recordRecentCommandId(id: string, storage: StorageLike | null = defaultStorage()): void {
    const next = [id, ...loadRecentCommandIds(storage).filter((existing) => existing !== id)].slice(0, MAX_RECENT);
    storage?.setItem(RECENT_KEY, JSON.stringify(next));
}

/** Subsequence match: every query char must appear in order in the label. Consecutive runs score higher. */
function fuzzyScore(query: string, label: string): number | null {
    const text = label.toLowerCase();
    let qi = 0;
    let score = 0;
    let lastIndex = -1;
    for (let ti = 0; ti < text.length && qi < query.length; ti++) {
        if (text[ti] === query[qi]) {
            score += lastIndex === ti - 1 ? 2 : 1;
            lastIndex = ti;
            qi++;
        }
    }
    return qi === query.length ? score : null;
}

/** Empty query: recent commands first (most recent first), then the rest in list order. */
export function filterCommands(commands: PaletteCommand[], query: string, recentIds: string[]): PaletteCommand[] {
    const trimmed = query.trim();
    if (trimmed === '') {
        const byId = new Map(commands.map((command) => [command.id, command]));
        const recent = recentIds.map((id) => byId.get(id)).filter((command): command is PaletteCommand => !!command);
        const recentSet = new Set(recentIds);
        return [...recent, ...commands.filter((command) => !recentSet.has(command.id))];
    }
    const q = trimmed.toLowerCase();
    return commands
        .map((command) => ({ command, score: fuzzyScore(q, command.label) }))
        .filter((entry): entry is { command: PaletteCommand; score: number } => entry.score !== null)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.command);
}

/** Wraps a selection index into [0, length). */
export function clampSelection(index: number, length: number): number {
    if (length === 0) return 0;
    return ((index % length) + length) % length;
}

export interface PaletteKeyResult {
    /** New selection index, if the key moved the highlight. */
    activeIndex?: number;
    /** The command to run, if the key confirmed a selection. */
    ranCommand?: PaletteCommand;
}

/** Pure keydown dispatch so the React side (CommandPalette.tsx) stays a thin listener. */
export function handlePaletteKey(key: string, activeIndex: number, visible: PaletteCommand[]): PaletteKeyResult {
    if (key === 'ArrowDown') return { activeIndex: clampSelection(activeIndex + 1, visible.length) };
    if (key === 'ArrowUp') return { activeIndex: clampSelection(activeIndex - 1, visible.length) };
    if (key === 'Enter') {
        const command = visible[activeIndex];
        return command ? { ranCommand: command } : {};
    }
    return {};
}
