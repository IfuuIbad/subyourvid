import { useEffect, useSyncExternalStore } from 'react';

import { en } from './en';
import { id } from './id';

export type Locale = 'en' | 'id';
export type MessageKey = keyof typeof en;
export type Messages = typeof en;

const messages: Record<Locale, Messages> = { en, id };
const INTL_LOCALES: Record<Locale, string> = { en: 'en-US', id: 'id-ID' };
const STORAGE_KEY = 'subyourvid.locale';

// The server render stays 'en'; the real locale is applied after mount (same
// pattern as lib/theme.ts) so SSR hydration never mismatches.
let current: Locale = 'en';
let initialized = false;
const listeners = new Set<() => void>();

function detectLocale(): Locale {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'id') return stored;
    return window.navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function getLocale(): Locale {
    return current;
}

export function setLocale(locale: Locale): void {
    current = locale;
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, locale);
    for (const listener of listeners) listener();
}

/** BCP 47 tag for Intl date/number formatting with the active locale. */
export function intlLocale(): string {
    return INTL_LOCALES[current];
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
    const text = (messages[current] as Record<string, string | undefined>)[key];
    if (text === undefined) {
        // shortcut: warning only fires for keys built at runtime (e.g. `shortcut.${id}`); static keys are typed.
        if (import.meta.env.DEV) console.warn(`[i18n] missing key "${String(key)}" for locale "${current}"`);
        return String(key);
    }
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

/** Subscribe to locale changes so the component re-renders with fresh strings. */
export function useLocale(): Locale {
    const locale = useSyncExternalStore(subscribe, getLocale, () => 'en' as Locale);
    useEffect(() => {
        if (initialized) return;
        initialized = true;
        const detected = detectLocale();
        if (detected !== current) setLocale(detected);
    }, []);
    return locale;
}

/** Translation helper bound to the reactive locale. */
export function useT(): typeof t {
    useLocale();
    return t;
}
