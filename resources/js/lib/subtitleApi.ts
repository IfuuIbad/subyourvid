// Thin client for the subtitle document API (src/http/handlers/project_subtitles.rs).
// The server re-validates the whole document on save and stays authoritative;
// 422 responses carry the SubtitleError text under errors.document.

import { type SubtitleDoc, fromJson, toJson } from '../../../lib/subtitle';

export async function loadSubtitleDoc(projectId: number): Promise<SubtitleDoc> {
    const response = await fetch(`/api/projects/${projectId}/subtitle`);
    if (!response.ok) throw new Error(`subtitle load failed: ${response.status}`);
    return fromJson(await response.json());
}

export async function saveSubtitleDoc(projectId: number, doc: SubtitleDoc): Promise<void> {
    const response = await fetch(`/api/projects/${projectId}/subtitle`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toJson(doc)),
        // keepalive lets the pagehide flush survive navigation/reload.
        keepalive: true,
    });
    if (!response.ok) throw new Error(`subtitle save failed: ${response.status} ${await response.text()}`);
}
