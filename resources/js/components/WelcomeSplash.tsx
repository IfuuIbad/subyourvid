import { useEffect } from 'react';

import { useT } from '../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../lib/buttons';

interface Props {
    hasProject: boolean;
    onUpload: () => void;
    onStartTour: () => void;
    onOpenLast: () => void;
    onSkip: () => void;
}

/** First-run splash: shown once before the dashboard (localStorage flag). */
export function WelcomeSplash({ hasProject, onUpload, onStartTour, onOpenLast, onSkip }: Props) {
    const t = useT();

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onSkip();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    return (
        <div
            data-welcome-splash
            role="dialog"
            aria-label="SubYourVid"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-surface px-6 text-center text-ink"
        >
            <button type="button" data-welcome-skip onClick={onSkip} className={`absolute top-4 right-4 ${btnGhost}`}>
                {t('tour.skip')}
            </button>
            <div>
                <h1 className="text-3xl font-semibold">SubYourVid</h1>
                <p className="mt-2 max-w-md text-sm text-muted">{t('welcome.tagline')}</p>
            </div>
            <div className="flex flex-col items-stretch gap-2">
                <button type="button" data-welcome-upload onClick={onUpload} className={btnPrimary}>
                    {t('welcome.uploadFirst')}
                </button>
                <button type="button" data-welcome-tour onClick={onStartTour} className={btnSecondary}>
                    {t('welcome.startTour')}
                </button>
                {hasProject && (
                    <button type="button" data-welcome-last onClick={onOpenLast} className={btnSecondary}>
                        {t('welcome.openLast')}
                    </button>
                )}
            </div>
        </div>
    );
}
