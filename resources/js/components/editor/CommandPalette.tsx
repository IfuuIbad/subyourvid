import { useEffect, useMemo, useRef, useState } from 'react';

import { useT } from '../../i18n';
import { btnSecondary } from '../../lib/buttons';
import {
    filterCommands,
    handlePaletteKey,
    loadRecentCommandIds,
    recordRecentCommandId,
    type PaletteCommand,
} from '../../lib/commandPalette';

interface Props {
    commands: PaletteCommand[];
    onClose: () => void;
}

/** Ctrl+K palette. Escape is handled by EditorPage's shared dialog-close listener, not here. */
export function CommandPalette({ commands, onClose }: Props) {
    const t = useT();
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const visible = useMemo(() => filterCommands(commands, query, loadRecentCommandIds()), [commands, query]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const run = (command: PaletteCommand) => {
        recordRecentCommandId(command.id);
        onClose();
        command.run();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-6 pt-24">
            <div
                role="dialog"
                aria-label={t('palette.title')}
                className="w-full max-w-sm rounded-md border border-line bg-panel p-3 text-ink shadow-lg"
            >
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                        const result = handlePaletteKey(event.key, activeIndex, visible);
                        if (result.activeIndex !== undefined) {
                            event.preventDefault();
                            setActiveIndex(result.activeIndex);
                        }
                        if (result.ranCommand) {
                            event.preventDefault();
                            run(result.ranCommand);
                        }
                    }}
                    placeholder={t('palette.placeholder')}
                    aria-label={t('palette.title')}
                    data-palette-input
                    className="w-full rounded-sm border border-line bg-surface px-2 py-1.5 text-sm text-ink"
                />
                <ul className="mt-2 max-h-72 overflow-auto">
                    {visible.length === 0 && <li className="px-2 py-1.5 text-xs text-muted">{t('palette.empty')}</li>}
                    {visible.map((command, index) => (
                        <li key={command.id}>
                            <button
                                type="button"
                                data-palette-command={command.id}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => run(command)}
                                className={`w-full rounded-sm px-2 py-1.5 text-left text-sm ${
                                    index === activeIndex ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'
                                }`}
                            >
                                {command.label}
                            </button>
                        </li>
                    ))}
                </ul>
                <button type="button" onClick={onClose} className={`mt-2 ${btnSecondary}`}>
                    {t('cheatsheet.close')}
                </button>
            </div>
        </div>
    );
}
