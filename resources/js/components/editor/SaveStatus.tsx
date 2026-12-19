import { useT } from '../../i18n';
import { btnSecondary } from '../../lib/buttons';
import type { SaveState } from './CueListPanel';

const dotClass: Record<SaveState, string> = {
    idle: 'bg-muted/40',
    saving: 'bg-warning',
    saved: 'bg-success',
    error: 'bg-danger',
};

interface Props {
    state: SaveState;
    onRetry: () => void;
}

/** Header mirror of the cue-list save chip, plus a toast fallback on error (F-10). */
export function SaveStatus({ state, onRetry }: Props) {
    const t = useT();
    return (
        <>
            <span className="flex items-center gap-1.5 text-xs" data-save-indicator={state}>
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass[state]}`} />
                <span className={state === 'error' ? 'text-danger' : 'text-muted'}>
                    {state === 'error' ? t('cues.saveError') : state === 'saving' ? t('cues.saving') : t('cues.saved')}
                </span>
            </span>
            {state === 'error' && (
                <div
                    role="alert"
                    data-save-toast
                    className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-md border border-danger/60 bg-panel px-4 py-3 text-xs shadow-e2"
                >
                    <span className="text-danger">{t('error.saveFailed')}</span>
                    <button type="button" onClick={onRetry} className={btnSecondary}>
                        {t('error.retry')}
                    </button>
                </div>
            )}
        </>
    );
}
