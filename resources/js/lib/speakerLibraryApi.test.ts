import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    createLibrarySpeaker,
    deleteLibrarySpeaker,
    loadSpeakerLibrary,
    updateLibrarySpeaker,
    uploadLibrarySpeakerAvatar,
} from './speakerLibraryApi';

describe('loadSpeakerLibrary', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('fetches and returns the speaker list', async () => {
        const speakers = [{ id: 1, name: 'Host', color: '#60a5fa', hasAvatar: false }];
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: true, json: async () => ({ speakers }) })),
        );

        await expect(loadSpeakerLibrary()).resolves.toEqual(speakers);
    });

    it('throws when the load fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 500 })),
        );
        await expect(loadSpeakerLibrary()).rejects.toThrow('speaker library load failed: 500');
    });
});

describe('createLibrarySpeaker', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('POSTs the name and color', async () => {
        const fetchMock = vi.fn(async () => ({
            ok: true,
            json: async () => ({ id: 1, name: 'Host', color: '#60a5fa', hasAvatar: false }),
        }));
        vi.stubGlobal('fetch', fetchMock);

        await createLibrarySpeaker('Host', '#60a5fa');

        expect(fetchMock).toHaveBeenCalledWith('/api/speaker-library', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Host', color: '#60a5fa' }),
        });
    });

    it('throws when the create fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 422 })),
        );
        await expect(createLibrarySpeaker('', '#60a5fa')).rejects.toThrow('speaker library create failed: 422');
    });
});

describe('updateLibrarySpeaker', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('PUTs the name and color', async () => {
        const fetchMock = vi.fn(async () => ({
            ok: true,
            json: async () => ({ id: 7, name: 'Renamed', color: '#f472b6', hasAvatar: false }),
        }));
        vi.stubGlobal('fetch', fetchMock);

        await updateLibrarySpeaker(7, 'Renamed', '#f472b6');

        expect(fetchMock).toHaveBeenCalledWith('/api/speaker-library/7', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Renamed', color: '#f472b6' }),
        });
    });

    it('throws when the update fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 404 })),
        );
        await expect(updateLibrarySpeaker(7, 'Renamed', '#f472b6')).rejects.toThrow(
            'speaker library update failed: 404',
        );
    });
});

describe('deleteLibrarySpeaker', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('DELETEs the speaker', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, status: 204 }));
        vi.stubGlobal('fetch', fetchMock);

        await deleteLibrarySpeaker(7);

        expect(fetchMock).toHaveBeenCalledWith('/api/speaker-library/7', { method: 'DELETE' });
    });

    it('throws when the delete fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 404 })),
        );
        await expect(deleteLibrarySpeaker(7)).rejects.toThrow('speaker library delete failed: 404');
    });
});

describe('uploadLibrarySpeakerAvatar', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('POSTs the file as multipart form data', async () => {
        const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ avatarPath: 'avatars/7.png' }) }));
        vi.stubGlobal('fetch', fetchMock);
        const blob = new Blob(['x'], { type: 'image/png' });

        const avatarPath = await uploadLibrarySpeakerAvatar(7, blob);

        expect(avatarPath).toBe('avatars/7.png');
        expect(fetchMock).toHaveBeenCalledWith('/api/speaker-library/7/avatar', {
            method: 'POST',
            body: expect.any(FormData),
        });
    });

    it('throws when the upload fails', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => ({ ok: false, status: 422 })),
        );
        await expect(uploadLibrarySpeakerAvatar(7, new Blob(['x']))).rejects.toThrow(
            'speaker library avatar upload failed: 422',
        );
    });
});
