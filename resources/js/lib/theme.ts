// Binary on/off (docs/qa/fidelity-proof/parity-table.md): the OS preference
// only seeds the first visit, never a standing third mode.
export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'subyourvid.theme';

function systemPrefersDark(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function readThemeMode(): ThemeMode {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    return systemPrefersDark() ? 'dark' : 'light';
}

export function applyThemeMode(mode: ThemeMode): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
}

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
    return mode === 'dark' ? 'light' : 'dark';
}
