import { useEffect, useState, type CSSProperties } from 'react';

import { useT } from '../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../lib/buttons';
import {
    clearTourStep,
    loadTourStep,
    markTourSeen,
    resolveTourTarget,
    saveTourStep,
    tourKeyAction,
    tourSteps,
} from '../lib/tour';

interface Props {
    onClose: () => void;
}

const CARD_WIDTH = 320;
const CARD_HEIGHT_ESTIMATE = 170;
const GAP = 16;
const SPOTLIGHT_PAD = 8;

/** Fixed position for the spotlight "hole" over a real target, or null to center the card. */
function spotlightStyle(rect: DOMRect | null): CSSProperties | undefined {
    if (!rect) return undefined;
    return {
        top: rect.top - SPOTLIGHT_PAD,
        left: rect.left - SPOTLIGHT_PAD,
        width: rect.width + SPOTLIGHT_PAD * 2,
        height: rect.height + SPOTLIGHT_PAD * 2,
    };
}

function cardStyle(rect: DOMRect | null): CSSProperties {
    if (!rect) return {};
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const below = rect.bottom + GAP + CARD_HEIGHT_ESTIMATE <= vh;
    const top = below ? rect.bottom + GAP : Math.max(GAP, rect.top - GAP - CARD_HEIGHT_ESTIMATE);
    const left = Math.min(Math.max(GAP, rect.left), vw - CARD_WIDTH - GAP);
    return { position: 'fixed', top, left, width: CARD_WIDTH };
}

/** Spotlight guided tour: highlights a real element per step with a step card. */
export function TourOverlay({ onClose }: Props) {
    const t = useT();
    const [index, setIndex] = useState(() => loadTourStep());
    const [rect, setRect] = useState<DOMRect | null>(null);
    const step = tourSteps[index];
    const last = index === tourSteps.length - 1;

    useEffect(() => markTourSeen(), []);

    useEffect(() => {
        const target = resolveTourTarget(step);
        if (!target) {
            setRect(null);
            return;
        }
        target.scrollIntoView({ block: 'center', inline: 'center' });
        const raf = requestAnimationFrame(() => setRect(target.getBoundingClientRect()));
        return () => cancelAnimationFrame(raf);
    }, [step]);

    const goNext = () => (last ? finish() : setIndex((current) => current + 1));
    const goBack = () => setIndex((current) => Math.max(0, current - 1));
    const close = () => {
        saveTourStep(index);
        onClose();
    };
    const skip = () => {
        clearTourStep();
        onClose();
    };
    const finish = () => {
        clearTourStep();
        onClose();
    };

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const action = tourKeyAction(event.key);
            if (action === 'next') goNext();
            else if (action === 'prev') goBack();
            else if (action === 'close') close();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    return (
        <div data-tour-overlay className="fixed inset-0 z-50">
            <div
                className={rect ? 'fixed rounded-md' : 'fixed inset-0'}
                style={{ ...spotlightStyle(rect), boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)' }}
            />
            <div
                role="dialog"
                aria-label={t(step.title)}
                data-tour-step={step.id}
                style={cardStyle(rect)}
                className={
                    rect
                        ? 'rounded-md border border-line bg-panel p-4 text-ink shadow-lg'
                        : 'fixed inset-0 m-auto h-fit w-80 rounded-md border border-line bg-panel p-4 text-ink shadow-lg'
                }
            >
                <h2 className="text-sm font-medium">{t(step.title)}</h2>
                <p className="mt-1 text-xs text-muted">{t(step.body)}</p>
                <div data-tour-progress className="mt-3 flex items-center gap-1">
                    {tourSteps.map((s, i) => (
                        <span
                            key={s.id}
                            data-tour-dot={i}
                            aria-hidden
                            className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-accent' : 'bg-line'}`}
                        />
                    ))}
                    <span className="ml-auto text-[10px] text-muted">
                        {t('tour.progress', { current: index + 1, total: tourSteps.length })}
                    </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <button type="button" data-tour-skip onClick={skip} className={btnGhost}>
                        {t('tour.skip')}
                    </button>
                    <div className="ml-auto flex gap-2">
                        {index > 0 && (
                            <button type="button" data-tour-prev onClick={goBack} className={btnSecondary}>
                                {t('tour.back')}
                            </button>
                        )}
                        <button type="button" data-tour-next onClick={goNext} className={btnPrimary}>
                            {last ? t('tour.finish') : t('tour.next')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
