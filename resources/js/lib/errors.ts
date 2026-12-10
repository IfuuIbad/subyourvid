// Maps failed HTTP calls to actionable localized error strings; raw server
// text is only ever shown as a secondary "technical detail" line.

import type { MessageKey } from '../i18n';

/** Key for the user-facing cause of a failed request. */
export function failureKey(status: number | null | undefined): MessageKey {
    if (status === null || status === undefined) return 'error.network';
    if (status === 413) return 'error.tooLarge';
    if (status === 415 || status === 422) return 'error.invalidVideo';
    return 'error.server';
}
