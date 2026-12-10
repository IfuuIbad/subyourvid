// First-run hint strip persistence (per user, per browser).

export const HINT_KEY = 'subyourvid.hintDismissed';

interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.localStorage;
}

/** True once the hint has been dismissed on this browser. */
export function isHintDismissed(storage: StorageLike | null = defaultStorage()): boolean {
    return storage?.getItem(HINT_KEY) === '1';
}

/** Remember the dismissal so the strip never comes back. */
export function dismissHint(storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(HINT_KEY, '1');
}
