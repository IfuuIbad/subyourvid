import { useEffect, useState } from 'react';

import { useT } from '../i18n';
import { matchShortcut } from '../lib/shortcuts';
import { applyThemeMode, readThemeMode, toggleThemeMode, type ThemeMode } from '../lib/theme';

/** Single-click on/off toggle (sun/moon), ported from the artifact's topbar —
 * no dropdown, no system mode: docs/qa/fidelity-proof/parity-table.md. */
export function ThemeToggle() {
    const t = useT();
    const [mode, setMode] = useState<ThemeMode>('dark');

    useEffect(() => {
        setMode(readThemeMode());
    }, []);

    const toggle = () => {
        const next = toggleThemeMode(mode);
        applyThemeMode(next);
        setMode(next);
    };

    // theme.toggle (Ctrl+Shift+L) is wired here because the toggle owns theme state.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (matchShortcut(event)?.id === 'theme.toggle') toggle();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    const nextLabel = t(`theme.${toggleThemeMode(mode)}`);

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={t('theme.switchTo', { mode: nextLabel })}
            title={t('theme.switchTo', { mode: nextLabel })}
            className="flex h-7 w-7 items-center justify-center rounded-sm text-secondary hover:bg-surface-3 hover:text-ink"
        >
            {mode === 'dark' ? (
                <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7Z" />
                </svg>
            ) : (
                <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="8" cy="8" r="3" />
                    <path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1" />
                </svg>
            )}
        </button>
    );
}
