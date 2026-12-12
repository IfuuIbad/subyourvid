// Guided tour: the 8-step step map plus the first-run seen flags (per user,
// per browser). Step position persists so an Esc/close resumes where the
// user left off; Skip/finish restarts at step 1 next time.

import type { MessageKey } from '../i18n';

export interface TourStep {
    id: string;
    /** CSS selectors for the spotlight target; the first match wins. */
    targets: string[];
    title: MessageKey;
    body: MessageKey;
}

export const tourSteps: TourStep[] = [
    {
        id: 'upload',
        // Falls back to the editor's back-to-projects link when the
        // dashboard dropzone is not on screen (tour started inside the editor).
        targets: ['[data-tour="dropzone"]', '[data-tour="project-home"]'],
        title: 'tour.step.upload.title',
        body: 'tour.step.upload.body',
    },
    {
        id: 'autosubtitle',
        targets: ['[data-tour="auto-subtitle"]'],
        title: 'tour.step.autosubtitle.title',
        body: 'tour.step.autosubtitle.body',
    },
    {
        id: 'cues',
        targets: ['[data-tour="cue-list"]'],
        title: 'tour.step.cues.title',
        body: 'tour.step.cues.body',
    },
    {
        id: 'speakers',
        targets: ['[data-speakers-open]'],
        title: 'tour.step.speakers.title',
        body: 'tour.step.speakers.body',
    },
    {
        id: 'edit',
        targets: ['[data-cue-row]'],
        title: 'tour.step.edit.title',
        body: 'tour.step.edit.body',
    },
    {
        id: 'style',
        targets: ['[data-scope-toggle]'],
        title: 'tour.step.style.title',
        body: 'tour.step.style.body',
    },
    {
        id: 'export',
        targets: ['[data-tour="export"]'],
        title: 'tour.step.export.title',
        body: 'tour.step.export.body',
    },
    {
        id: 'shortcuts',
        targets: ['[data-tour="shortcuts"]'],
        title: 'tour.step.shortcuts.title',
        body: 'tour.step.shortcuts.body',
    },
];

export const TOUR_SEEN_KEY = 'subyourvid.tourSeen';
export const TOUR_STEP_KEY = 'subyourvid.tourStep';
export const WELCOME_KEY = 'subyourvid.welcomeSeen';

interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.localStorage;
}

/** True once the tour has been opened on this browser (auto-start only once). */
export function isTourSeen(storage: StorageLike | null = defaultStorage()): boolean {
    return storage?.getItem(TOUR_SEEN_KEY) === '1';
}

export function markTourSeen(storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(TOUR_SEEN_KEY, '1');
}

/** True once the welcome splash has been shown on this browser. */
export function isWelcomeSeen(storage: StorageLike | null = defaultStorage()): boolean {
    return storage?.getItem(WELCOME_KEY) === '1';
}

export function markWelcomeSeen(storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(WELCOME_KEY, '1');
}

/** Resume point of an interrupted tour; 0 when none (or out of range). */
export function loadTourStep(storage: StorageLike | null = defaultStorage()): number {
    const raw = storage?.getItem(TOUR_STEP_KEY);
    const step = raw === null || raw === undefined ? NaN : Number(raw);
    return Number.isInteger(step) && step >= 0 && step < tourSteps.length ? step : 0;
}

export function saveTourStep(step: number, storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(TOUR_STEP_KEY, String(step));
}

/** Forget the resume point so the next tour starts at step 1. */
export function clearTourStep(storage: StorageLike | null = defaultStorage()): void {
    storage?.setItem(TOUR_STEP_KEY, '0');
}

/** Keyboard routing for the tour (arrows + Esc, per spec). */
export function tourKeyAction(key: string): 'next' | 'prev' | 'close' | null {
    switch (key) {
        case 'ArrowRight':
            return 'next';
        case 'ArrowLeft':
            return 'prev';
        case 'Escape':
            return 'close';
        default:
            return null;
    }
}

/** First existing element for a step's target chain, or null (centered card). */
export function resolveTourTarget(step: TourStep, root: ParentNode = document): Element | null {
    for (const selector of step.targets) {
        const found = root.querySelector(selector);
        if (found) return found;
    }
    return null;
}

export const JUST_CREATED_KEY = 'subyourvid.justCreated';

function defaultSessionStorage(): StorageLike | null {
    return typeof window === 'undefined' ? null : window.sessionStorage;
}

/** Marks that a project was just created, so the editor it lands on can auto-start the tour. */
export function flagProjectJustCreated(storage: StorageLike | null = defaultSessionStorage()): void {
    storage?.setItem(JUST_CREATED_KEY, '1');
}

/** Reads and clears the just-created flag; true only the one time it was set. */
export function consumeProjectJustCreated(storage: StorageLike | null = defaultSessionStorage()): boolean {
    const was = storage?.getItem(JUST_CREATED_KEY) === '1';
    storage?.setItem(JUST_CREATED_KEY, '0');
    return was;
}
