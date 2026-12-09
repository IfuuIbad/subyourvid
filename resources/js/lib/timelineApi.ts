// Thin client for the timeline API (src/http/handlers/project_timelines.rs).
// Same save semantics as the subtitle doc: every PUT replaces the whole cut
// list (last-write-wins) and the server re-validates it atomically; 422
// responses carry the error text under errors.segments.

import { fromSegments, type Timeline } from '../../../lib/timeline';

interface TimelineBody {
    segments: Array<{ id: number; sourceIn: number; sourceOut: number }>;
    totalFrames: number;
}

export async function loadTimeline(projectId: number): Promise<Timeline> {
    const response = await fetch(`/api/projects/${projectId}/timeline`);
    if (!response.ok) throw new Error(`timeline load failed: ${response.status}`);
    const body: TimelineBody = await response.json();
    return fromSegments(body.segments);
}

export async function saveTimeline(projectId: number, timeline: Timeline): Promise<void> {
    const response = await fetch(`/api/projects/${projectId}/timeline`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments: timeline.segments }),
    });
    if (!response.ok) throw new Error(`timeline save failed: ${response.status} ${await response.text()}`);
}
