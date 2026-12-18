// Thin client for the cross-project speaker library API
// (src/http/handlers/speaker_library.rs). A library entry is identity only
// (name/color/avatar); applying one to a project copies those fields onto that
// project's own speaker row and, for the avatar, re-uploads the image bytes
// through the normal per-project avatar endpoint (lib/avatarApi.ts) -- a
// project's speaker avatar is always served from its own project-scoped path.

export interface LibrarySpeaker {
    id: number;
    name: string;
    color: string;
    hasAvatar: boolean;
}

export function speakerLibraryAvatarUrl(id: number): string {
    return `/api/speaker-library/${id}/avatar`;
}

export async function loadSpeakerLibrary(): Promise<LibrarySpeaker[]> {
    const response = await fetch('/api/speaker-library');
    if (!response.ok) throw new Error(`speaker library load failed: ${response.status}`);
    const body = (await response.json()) as { speakers: LibrarySpeaker[] };
    return body.speakers;
}

export async function createLibrarySpeaker(name: string, color: string): Promise<LibrarySpeaker> {
    const response = await fetch('/api/speaker-library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
    });
    if (!response.ok) throw new Error(`speaker library create failed: ${response.status}`);
    return (await response.json()) as LibrarySpeaker;
}

export async function updateLibrarySpeaker(id: number, name: string, color: string): Promise<LibrarySpeaker> {
    const response = await fetch(`/api/speaker-library/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
    });
    if (!response.ok) throw new Error(`speaker library update failed: ${response.status}`);
    return (await response.json()) as LibrarySpeaker;
}

export async function deleteLibrarySpeaker(id: number): Promise<void> {
    const response = await fetch(`/api/speaker-library/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`speaker library delete failed: ${response.status}`);
}

export async function uploadLibrarySpeakerAvatar(id: number, file: File | Blob): Promise<string> {
    const body = new FormData();
    body.append('avatar', file, 'avatar');
    const response = await fetch(speakerLibraryAvatarUrl(id), { method: 'POST', body });
    if (!response.ok) throw new Error(`speaker library avatar upload failed: ${response.status}`);
    const { avatarPath } = (await response.json()) as { avatarPath: string };
    return avatarPath;
}
