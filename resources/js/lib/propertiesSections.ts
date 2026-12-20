// Properties panel collapse state persistence (per user, per browser).

export type SectionId = 'more' | 'transitions' | 'effects';

export const SECTIONS_KEY = 'subyourvid.propertiesSections';
const defaultOpen: SectionId[] = [];

interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.localStorage;
}

/** Open sections for this browser, or all-closed (matching the artifact's default state) on first load. */
export function readOpenSections(storage: StorageLike | null = defaultStorage()): Set<SectionId> {
    try {
        const raw = storage?.getItem(SECTIONS_KEY);
        if (!raw) return new Set(defaultOpen);
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed as SectionId[]);
    } catch {
        // fall through to default
    }
    return new Set(defaultOpen);
}

export function saveOpenSections(open: ReadonlySet<SectionId>, storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(SECTIONS_KEY, JSON.stringify([...open]));
}
