// Shared "create a project from a video file" flow, used by the dashboard
// dropzone and the header's "+ New project" button (DashboardShell). XHR
// instead of fetch: only its upload events carry progress.

import { router } from '@inertiajs/react';

import { flagProjectJustCreated } from './tour';

export interface UploadCallbacks {
    onProgress?: (percent: number) => void;
    onFail?: (status: number | null) => void;
}

export function uploadProjectVideo(
    file: File,
    callbacks: UploadCallbacks = {},
    afterCreate?: (projectId: number) => Promise<void>,
): void {
    const request = new XMLHttpRequest();
    request.open('POST', '/api/projects');
    request.upload.onprogress = (event) => {
        if (event.lengthComputable) callbacks.onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
        let created: { id?: number } = {};
        try {
            created = JSON.parse(request.responseText) as { id?: number };
        } catch {
            // non-JSON body: handled as failure below
        }
        if (request.status !== 201 || typeof created.id !== 'number') {
            callbacks.onFail?.(request.status);
            return;
        }
        const id = created.id;
        flagProjectJustCreated();
        void (afterCreate ? afterCreate(id) : Promise.resolve()).finally(() => {
            router.visit(`/editor?project=${id}`);
        });
    };
    request.onerror = () => callbacks.onFail?.(null);
    const form = new FormData();
    form.append('video', file);
    request.send(form);
}
