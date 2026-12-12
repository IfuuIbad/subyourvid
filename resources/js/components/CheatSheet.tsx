import { useT, type MessageKey } from '../i18n';
import { keymapGroups } from '../lib/keymap';

interface Props {
    open: boolean;
    onClose: () => void;
    onStartTour?: () => void;
}

export function CheatSheet({ open, onClose, onStartTour }: Props) {
    const t = useT();
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('cheatsheet.title')}
                className="max-h-full w-full max-w-2xl overflow-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('cheatsheet.title')}</h2>
                    <button type="button" onClick={onClose} className="text-xs text-muted hover:text-ink">
                        {t('cheatsheet.close')}
                    </button>
                </div>
                <div data-quickstart className="mt-4 rounded-sm border border-line bg-surface/50 px-3 py-2">
                    <h3 className="text-xs font-medium tracking-wide text-accent uppercase">{t('hint.title')}</h3>
                    <p className="mt-1 text-xs text-muted">{t('hint.steps')}</p>
                    <p className="text-xs text-muted">{t('hint.shortcuts')}</p>
                    {onStartTour && (
                        <button
                            type="button"
                            data-tour-start
                            onClick={onStartTour}
                            className="mt-2 rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                        >
                            {t('tour.start')}
                        </button>
                    )}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                    {keymapGroups.map(({ group, shortcuts }) => (
                        <div key={group}>
                            <h3 className="text-xs font-medium tracking-wide text-muted uppercase">
                                {t(`keymap.group.${group}`)}
                            </h3>
                            <dl className="mt-2 space-y-1">
                                {shortcuts.map((shortcut) => (
                                    <div key={shortcut.id} className="flex items-center justify-between gap-4 text-sm">
                                        <dt>{t(`shortcut.${shortcut.id}` as MessageKey)}</dt>
                                        <dd className="flex shrink-0 items-center gap-1">
                                            {shortcut.keys.map((key) => (
                                                <kbd
                                                    key={key}
                                                    className="rounded border border-line bg-surface px-1.5 py-0.5 text-xs text-muted"
                                                >
                                                    {key}
                                                </kbd>
                                            ))}
                                            {shortcut.alias && (
                                                <span className="flex items-center gap-1">
                                                    <span className="text-[10px] text-muted">/</span>
                                                    {shortcut.alias.map((key) => (
                                                        <kbd
                                                            key={key}
                                                            className="rounded border border-line bg-surface px-1.5 py-0.5 text-xs text-muted"
                                                        >
                                                            {key}
                                                        </kbd>
                                                    ))}
                                                </span>
                                            )}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    ))}
                </div>
                <p className="mt-4 text-xs text-muted">{t('cheatsheet.dragNote')}</p>
            </div>
        </div>
    );
}
