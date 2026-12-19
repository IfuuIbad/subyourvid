// Thin client for the project API (src/http/handlers/projects.rs).

import { makeFps } from '../../../lib/time';
import type { Project, ProjectStatus } from '../types/editor';

export interface ProjectPayload {
    id: number;
    name: string;
    fps: { numerator: number; denominator: number };
    width: number;
    height: number;
    durationFrames: number;
    videoUrl: string;
    thumbnailUrl: string | null;
    createdAt: string;
    status: ProjectStatus;
}

export function toProject(payload: ProjectPayload): Project {
    const fps = makeFps(payload.fps.numerator, payload.fps.denominator);
    if (!fps) throw new Error(`project ${payload.id} has an invalid fps`);
    return {
        id: payload.id,
        name: payload.name,
        fps,
        width: payload.width,
        height: payload.height,
        durationFrames: payload.durationFrames,
        videoSrc: payload.videoUrl,
        thumbnailSrc: payload.thumbnailUrl,
        createdAt: payload.createdAt.slice(0, 10),
        status: payload.status,
    };
}

export async function loadProjects(query?: string): Promise<Project[]> {
    const search = query?.trim();
    const url = search ? `/api/projects?q=${encodeURIComponent(search)}` : '/api/projects';
    const response = await fetch(url);
    if (!response.ok) throw new Error(`projects load failed: ${response.status}`);
    const body = (await response.json()) as { projects: ProjectPayload[] };
    return body.projects.map(toProject);
}

export async function loadProject(id: number): Promise<Project> {
    const response = await fetch(`/api/projects/${id}`);
    if (!response.ok) throw new Error(`project load failed: ${response.status}`);
    return toProject((await response.json()) as ProjectPayload);
}

export async function deleteProject(id: number): Promise<void> {
    const response = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`project delete failed: ${response.status}`);
}

export async function duplicateProject(id: number): Promise<{ id: number; name: string }> {
    const response = await fetch(`/api/projects/${id}/duplicate`, { method: 'POST' });
    if (!response.ok) throw new Error(`project duplicate failed: ${response.status}`);
    return (await response.json()) as { id: number; name: string };
}
