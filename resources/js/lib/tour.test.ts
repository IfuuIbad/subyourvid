import { describe, expect, it } from 'vitest';

import {
    clearTourStep,
    consumeProjectJustCreated,
    flagProjectJustCreated,
    isTourSeen,
    isWelcomeSeen,
    JUST_CREATED_KEY,
    loadTourStep,
    markTourSeen,
    markWelcomeSeen,
    resolveTourTarget,
    saveTourStep,
    TOUR_SEEN_KEY,
    TOUR_STEP_KEY,
    tourKeyAction,
    tourSteps,
    WELCOME_KEY,
    type TourStep,
} from './tour';

function fakeStorage(initial: Record<string, string> = {}) {
    const data = new Map(Object.entries(initial));
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
    };
}

function fakeRoot(matches: Record<string, object>): ParentNode {
    return {
        querySelector: (selector: string) => (matches[selector] as Element | undefined) ?? null,
    } as unknown as ParentNode;
}

describe('tour seen / welcome seen flags', () => {
    it('are unseen until marked, under their own storage keys', () => {
        const storage = fakeStorage();
        expect(isTourSeen(storage)).toBe(false);
        markTourSeen(storage);
        expect(isTourSeen(storage)).toBe(true);
        expect(storage.getItem(TOUR_SEEN_KEY)).toBe('1');
    });

    it('track the welcome splash independently of the tour', () => {
        const storage = fakeStorage();
        markTourSeen(storage);
        expect(isWelcomeSeen(storage)).toBe(false);
        markWelcomeSeen(storage);
        expect(isWelcomeSeen(storage)).toBe(true);
        expect(storage.getItem(WELCOME_KEY)).toBe('1');
    });
});

describe('tour step resume point', () => {
    it('defaults to 0 when nothing is stored', () => {
        expect(loadTourStep(fakeStorage())).toBe(0);
    });

    it('round-trips a saved step', () => {
        const storage = fakeStorage();
        saveTourStep(3, storage);
        expect(loadTourStep(storage)).toBe(3);
        expect(storage.getItem(TOUR_STEP_KEY)).toBe('3');
    });

    it('treats an out-of-range or corrupt value as 0', () => {
        expect(loadTourStep(fakeStorage({ [TOUR_STEP_KEY]: '999' }))).toBe(0);
        expect(loadTourStep(fakeStorage({ [TOUR_STEP_KEY]: 'nope' }))).toBe(0);
    });

    it('clearTourStep resets to 0', () => {
        const storage = fakeStorage();
        saveTourStep(5, storage);
        clearTourStep(storage);
        expect(loadTourStep(storage)).toBe(0);
    });
});

describe('tourKeyAction', () => {
    it('maps arrows and Escape, and nothing else', () => {
        expect(tourKeyAction('ArrowRight')).toBe('next');
        expect(tourKeyAction('ArrowLeft')).toBe('prev');
        expect(tourKeyAction('Escape')).toBe('close');
        expect(tourKeyAction('Enter')).toBe(null);
    });
});

describe('resolveTourTarget', () => {
    const step: TourStep = tourSteps[0]; // ['[data-tour="dropzone"]', '[data-tour="project-home"]']

    it('returns the first matching target', () => {
        const dropzone = {};
        expect(resolveTourTarget(step, fakeRoot({ '[data-tour="dropzone"]': dropzone }))).toBe(dropzone);
    });

    it('falls back to a later selector when the first is absent', () => {
        const fallback = {};
        expect(resolveTourTarget(step, fakeRoot({ '[data-tour="project-home"]': fallback }))).toBe(fallback);
    });

    it('returns null (centered card) when no selector matches', () => {
        expect(resolveTourTarget(step, fakeRoot({}))).toBe(null);
    });
});

describe('just-created flag', () => {
    it('is false until flagged, and only true once', () => {
        const storage = fakeStorage();
        expect(consumeProjectJustCreated(storage)).toBe(false);
        flagProjectJustCreated(storage);
        expect(storage.getItem(JUST_CREATED_KEY)).toBe('1');
        expect(consumeProjectJustCreated(storage)).toBe(true);
        expect(consumeProjectJustCreated(storage)).toBe(false);
    });
});
