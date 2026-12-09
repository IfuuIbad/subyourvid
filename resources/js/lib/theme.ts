export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'subyourvid.theme';

export function readThemeMode(): ThemeMode {
    if (typeof window === 'undefined') return 'system';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export function resolveDarkMode(mode: ThemeMode): boolean {
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeMode(mode: ThemeMode): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.classList.toggle('dark', resolveDarkMode(mode));
}

export function nextThemeMode(mode: ThemeMode): ThemeMode {
    return mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
}
