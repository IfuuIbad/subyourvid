import { useT } from '../i18n';

interface FirstRunHintProps {
    onDismiss: () => void;
}

/** Dismissible quick-start strip: happy path + keyboard cheat-sheet hint. */
export function FirstRunHint({ onDismiss }: FirstRunHintProps) {
    const t = useT();
    return (
        <div className="flex items-center gap-3 border-b border-line bg-accent/5 px-4 py-2">
            <span className="shrink-0 text-xs font-medium text-accent">{t('hint.title')}</span>
            <span className="text-xs text-muted">{t('hint.steps')}</span>
            <span className="hidden text-xs text-muted sm:inline">{t('hint.shortcuts')}</span>
            <button
                type="button"
                onClick={onDismiss}
                className="ml-auto shrink-0 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
            >
                {t('hint.dismiss')}
            </button>
        </div>
    );
}
