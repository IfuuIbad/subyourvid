import { describe, expect, it } from 'vitest';

import { failureKey } from './errors';
import { HINT_KEY, dismissHint, isHintDismissed } from './hint';

function fakeStorage(initial: Record<string, string> = {}) {
    const data = new Map(Object.entries(initial));
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
    };
}

describe('hint dismissal', () => {
    it('shows the hint until it is dismissed', () => {
        const storage = fakeStorage();
        expect(isHintDismissed(storage)).toBe(false);
        dismissHint(storage);
        expect(isHintDismissed(storage)).toBe(true);
    });

    it('persists the dismissal under a stable key', () => {
        const storage = fakeStorage();
        dismissHint(storage);
        expect(storage.getItem(HINT_KEY)).toBe('1');
    });

    it('treats a missing or corrupt value as not dismissed', () => {
        expect(isHintDismissed(fakeStorage({ [HINT_KEY]: '0' }))).toBe(false);
        expect(isHintDismissed(null)).toBe(false);
    });
});

describe('failureKey', () => {
    it('maps statuses to actionable causes', () => {
        expect(failureKey(undefined)).toBe('error.network');
        expect(failureKey(null)).toBe('error.network');
        expect(failureKey(413)).toBe('error.tooLarge');
        expect(failureKey(415)).toBe('error.invalidVideo');
        expect(failureKey(422)).toBe('error.invalidVideo');
        expect(failureKey(500)).toBe('error.server');
    });
});
