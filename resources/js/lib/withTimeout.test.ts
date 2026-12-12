import { afterEach, describe, expect, it, vi } from 'vitest';

import { TimeoutError, withTimeout } from './withTimeout';

afterEach(() => {
    vi.useRealTimers();
});

describe('withTimeout', () => {
    it('resolves with the value once the promise settles before the deadline', async () => {
        vi.useFakeTimers();
        const result = withTimeout(Promise.resolve('ok'), 15000);
        await vi.advanceTimersByTimeAsync(0);
        await expect(result).resolves.toBe('ok');
    });

    it('rejects with TimeoutError once the deadline passes with no settlement', async () => {
        vi.useFakeTimers();
        const result = withTimeout(new Promise(() => {}), 15000);
        const assertion = expect(result).rejects.toBeInstanceOf(TimeoutError);
        await vi.advanceTimersByTimeAsync(15000);
        await assertion;
    });

    it('does not reject once the promise already settled before the deadline', async () => {
        vi.useFakeTimers();
        const result = withTimeout(Promise.resolve('fast'), 15000);
        await vi.advanceTimersByTimeAsync(0);
        await expect(result).resolves.toBe('fast');
        await vi.advanceTimersByTimeAsync(15000);
    });

    it('propagates the original rejection reason, not a timeout', async () => {
        await expect(withTimeout(Promise.reject(new Error('boom')), 15000)).rejects.toThrow('boom');
    });
});
