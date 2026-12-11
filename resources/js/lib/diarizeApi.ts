// Thin client for the auto speaker-detection API
// (src/http/handlers/project_diarizations.rs). The run lives in a queue job
// whose state file the editor polls; labels land as cue suggestions, never as
// direct writes to the subtitle document.

import type { DiarizeStatus } from '../../../lib/diarization';

/** Start (or re-run) the detection; a live run just re-attaches. */
export async function startDiarize(projectId: number): Promise<void> {
    const response = await fetch(`/api/projects/${projectId}/diarize`, { method: 'POST' });
    if (!response.ok) throw new Error(`diarize start failed: ${response.status}`);
}

/** The current run: queued, running (phase + percent), done (segments), or error. */
export async function loadDiarizeStatus(projectId: number): Promise<DiarizeStatus | null> {
    const response = await fetch(`/api/projects/${projectId}/diarize`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`diarize status failed: ${response.status}`);
    return (await response.json()) as DiarizeStatus;
}

/** Cancel a queued/running run; the job stops at its next window. */
export async function cancelDiarize(projectId: number): Promise<void> {
    const response = await fetch(`/api/projects/${projectId}/diarize`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`diarize cancel failed: ${response.status}`);
}
