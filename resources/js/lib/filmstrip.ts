// Timeline video-lane strip client (src/http/handlers/project_filmstrip.rs): a
// capped set of cached frame thumbnails, generated server-side on first request.

export interface FilmstripMeta {
    count: number;
    intervalSeconds: number;
}

export async function loadFilmstripMeta(projectId: number): Promise<FilmstripMeta> {
    const response = await fetch(`/api/projects/${projectId}/filmstrip`);
    if (!response.ok) throw new Error(`filmstrip load failed: ${response.status}`);
    return response.json();
}

export function filmstripFrameUrl(projectId: number, index: number): string {
    return `/api/projects/${projectId}/filmstrip/${index}`;
}
