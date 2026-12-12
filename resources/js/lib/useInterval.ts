import { useEffect, useRef } from 'react';

/**
 * Runs `callback` every `delayMs` while it isn't `null`, clearing the timer on unmount or when
 * `delayMs` changes. Always calls the latest `callback`, so callers don't need to memoize it.
 */
export function useInterval(callback: () => void, delayMs: number | null): void {
    const callbackRef = useRef(callback);
    callbackRef.current = callback;

    useEffect(() => {
        if (delayMs === null) return;
        const timer = window.setInterval(() => callbackRef.current(), delayMs);
        return () => window.clearInterval(timer);
    }, [delayMs]);
}
