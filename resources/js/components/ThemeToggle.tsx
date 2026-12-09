import { useEffect, useState } from 'react';

import { useT } from '../i18n';
import { matchShortcut } from '../lib/shortcuts';
import { applyThemeMode, nextThemeMode, readThemeMode, type ThemeMode } from '../lib/theme';

export function ThemeToggle() {
    const t = useT();
    const [mode, setMode] = useState<ThemeMode>('system');

    useEffect(() => {
        setMode(readThemeMode());
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const syncSystem = () => {
            if (readThemeMode() === 'system') {
                document.documentElement.classList.toggle('dark', media.matches);
            }
        };
        media.addEventListener('change', syncSystem);
        return () => media.removeEventListener('change', syncSystem);
    }, []);

    const cycle = () => {
        const next = nextThemeMode(mode);
        applyThemeMode(next);
        setMode(next);
    };

    // theme.cycle (Ctrl+Shift+L) is wired here because the toggle owns theme state.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (matchShortcut(event)?.id === 'theme.cycle') cycle();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    const modeLabel = t(`theme.${mode}`);

    return (
        <button
            type="button"
            onClick={cycle}
            title={t('theme.tooltip', { mode: modeLabel })}
            className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
        >
            {t('theme.label')}: {modeLabel}
        </button>
    );
}
