// Thin client for the storage usage API (src/http/handlers/storage.rs, project_videos.rs).

export interface StorageProject {
    id: number;
    name: string;
    videoBytes: number;
    canFreeSpace: boolean;
}

export interface StorageUsage {
    totalBytes: number;
    projects: StorageProject[];
}

export async function loadStorageUsage(): Promise<StorageUsage> {
    const response = await fetch('/api/storage/usage');
    if (!response.ok) throw new Error(`storage usage load failed: ${response.status}`);
    return (await response.json()) as StorageUsage;
}

export async function freeProjectVideo(id: number): Promise<void> {
    const response = await fetch(`/api/projects/${id}/video`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`free video failed: ${response.status}`);
}
