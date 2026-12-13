// Thin client for the per-speaker avatar image API
// (src/http/handlers/project_avatars.rs). The handler never touches the
// subtitle document itself: the caller folds `avatarPath` (or its removal)
// into its own copy of the speaker and lets the normal document autosave
// persist it, the same round-trip a color/theme edit already takes.

/** URL for the `<img>` tag; also the upload/delete endpoint. */
export function avatarImageUrl(projectId: number, speakerId: number): string {
    return `/api/projects/${projectId}/speakers/${speakerId}/avatar`;
}

export async function uploadAvatar(projectId: number, speakerId: number, file: File): Promise<string> {
    const body = new FormData();
    body.append('avatar', file);
    const response = await fetch(avatarImageUrl(projectId, speakerId), { method: 'POST', body });
    if (!response.ok) throw new Error(`avatar upload failed: ${response.status} ${await response.text()}`);
    const { avatarPath } = (await response.json()) as { avatarPath: string };
    return avatarPath;
}

export async function deleteAvatar(projectId: number, speakerId: number): Promise<void> {
    const response = await fetch(avatarImageUrl(projectId, speakerId), { method: 'DELETE' });
    if (!response.ok) throw new Error(`avatar delete failed: ${response.status}`);
}
