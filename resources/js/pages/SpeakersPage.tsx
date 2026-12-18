import { useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';

import { DashboardShell } from '../components/dashboard/DashboardShell';
import { useT } from '../i18n';
import { btnPrimary, btnGhost } from '../lib/buttons';
import { loadProjects } from '../lib/projectApi';
import {
    createLibrarySpeaker,
    deleteLibrarySpeaker,
    loadSpeakerLibrary,
    speakerLibraryAvatarUrl,
    updateLibrarySpeaker,
    uploadLibrarySpeakerAvatar,
    type LibrarySpeaker,
} from '../lib/speakerLibraryApi';

const DEFAULT_COLOR = '#4FA8E8';

/**
 * "Pembicara" dashboard page: the artifact's sidebar nav links here, but the
 * artifact mockup only ever renders the Proyek (dashboard) route, so this
 * page's content isn't covered by a literal reference. It manages the
 * cross-project speaker library (lib/speakerLibraryApi.ts) -- the full
 * per-project theme/avatar editor (SpeakersDialog) stays in the editor,
 * since it needs a project's own live speakers and cue document.
 */
export default function SpeakersPage() {
    const t = useT();
    const [search, setSearch] = useState('');
    const [projectCount, setProjectCount] = useState<number | null>(null);
    const [speakers, setSpeakers] = useState<LibrarySpeaker[] | null>(null);
    const [name, setName] = useState('');
    const [color, setColor] = useState(DEFAULT_COLOR);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState('');
    const [editColor, setEditColor] = useState(DEFAULT_COLOR);
    const fileInputs = useRef<Record<number, HTMLInputElement | null>>({});

    useEffect(() => {
        loadProjects()
            .then((projects) => setProjectCount(projects.length))
            .catch(() => {
                // nav badge stays empty; not critical path for this page
            });
    }, []);

    const refresh = () =>
        loadSpeakerLibrary()
            .then(setSpeakers)
            .catch(() => setError(t('dashboard.speakersPage.loadError')));

    useEffect(() => {
        void refresh();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const addSpeaker = async () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        setError(null);
        try {
            await createLibrarySpeaker(trimmed, color);
            setName('');
            await refresh();
        } catch {
            setError(t('dashboard.speakersPage.addError'));
        }
    };

    const startRename = (speaker: LibrarySpeaker) => {
        setEditingId(speaker.id);
        setEditName(speaker.name);
        setEditColor(speaker.color);
    };

    const saveRename = async (speaker: LibrarySpeaker) => {
        const trimmed = editName.trim();
        if (!trimmed) return;
        setBusyId(speaker.id);
        setError(null);
        try {
            await updateLibrarySpeaker(speaker.id, trimmed, editColor);
            setEditingId(null);
            await refresh();
        } catch {
            setError(t('dashboard.speakersPage.renameError'));
        } finally {
            setBusyId(null);
        }
    };

    const removeSpeaker = async (speaker: LibrarySpeaker) => {
        setBusyId(speaker.id);
        setError(null);
        try {
            await deleteLibrarySpeaker(speaker.id);
            await refresh();
        } catch {
            setError(t('dashboard.speakersPage.deleteError'));
        } finally {
            setBusyId(null);
        }
    };

    const uploadAvatar = async (speaker: LibrarySpeaker, file: File) => {
        setBusyId(speaker.id);
        setError(null);
        try {
            await uploadLibrarySpeakerAvatar(speaker.id, file);
            await refresh();
        } catch {
            setError(t('dashboard.speakersPage.avatarError'));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <>
            <Head title={t('dashboard.speakersPage.title')} />
            <DashboardShell active="speakers" search={search} onSearchChange={setSearch} projectCount={projectCount}>
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">{t('dashboard.speakersPage.title')}</h1>
                    <p className="mt-1 text-xs text-muted">{t('dashboard.speakersPage.hint')}</p>
                </div>

                {error && <p className="text-xs text-danger">{error}</p>}

                <div className="flex max-w-md items-center gap-2">
                    <input
                        type="color"
                        aria-label={t('speakers.color')}
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                        className="h-8 w-10 shrink-0 cursor-pointer rounded-sm border border-line bg-surface"
                    />
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder={t('dashboard.speakersPage.addName')}
                        aria-label={t('dashboard.speakersPage.addName')}
                        className="min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1.5 text-sm"
                    />
                    <button
                        type="button"
                        disabled={!name.trim()}
                        onClick={() => void addSpeaker()}
                        className={btnPrimary}
                    >
                        {t('dashboard.speakersPage.add')}
                    </button>
                </div>

                <div className="max-w-md space-y-2">
                    {speakers === null ? null : speakers.length === 0 ? (
                        <p className="text-xs text-muted">{t('dashboard.speakersPage.empty')}</p>
                    ) : (
                        speakers.map((speaker) => (
                            <div
                                key={speaker.id}
                                data-library-speaker={speaker.id}
                                className="flex items-center gap-2 rounded-md border border-line bg-panel px-2 py-1.5"
                            >
                                <span
                                    className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-line bg-surface"
                                    style={{ backgroundColor: speaker.hasAvatar ? undefined : speaker.color }}
                                >
                                    {speaker.hasAvatar && (
                                        <img
                                            src={speakerLibraryAvatarUrl(speaker.id)}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    )}
                                </span>
                                {editingId === speaker.id ? (
                                    <>
                                        <input
                                            type="color"
                                            aria-label={t('speakers.color')}
                                            value={editColor}
                                            onChange={(event) => setEditColor(event.target.value)}
                                            className="h-7 w-8 shrink-0 cursor-pointer rounded-sm border border-line bg-surface"
                                        />
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(event) => setEditName(event.target.value)}
                                            aria-label={t('dashboard.speakersPage.addName')}
                                            className="min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1 text-sm"
                                        />
                                        <button
                                            type="button"
                                            disabled={busyId === speaker.id || !editName.trim()}
                                            onClick={() => void saveRename(speaker)}
                                            className={btnPrimary}
                                        >
                                            {t('dashboard.speakersPage.save')}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === speaker.id}
                                            onClick={() => setEditingId(null)}
                                            className={btnGhost}
                                        >
                                            {t('dashboard.speakersPage.cancel')}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span className="min-w-0 flex-1 truncate text-sm">{speaker.name}</span>
                                        <input
                                            ref={(el) => {
                                                fileInputs.current[speaker.id] = el;
                                            }}
                                            type="file"
                                            accept="image/png,image/webp"
                                            className="hidden"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0];
                                                event.target.value = '';
                                                if (file) void uploadAvatar(speaker, file);
                                            }}
                                        />
                                        <button
                                            type="button"
                                            disabled={busyId === speaker.id}
                                            onClick={() => fileInputs.current[speaker.id]?.click()}
                                            className={btnGhost}
                                        >
                                            {t('dashboard.speakersPage.avatarUpload')}
                                        </button>
                                        <button
                                            type="button"
                                            data-library-speaker-rename={speaker.id}
                                            disabled={busyId === speaker.id}
                                            onClick={() => startRename(speaker)}
                                            className={btnGhost}
                                        >
                                            {t('dashboard.speakersPage.rename')}
                                        </button>
                                    </>
                                )}
                                <button
                                    type="button"
                                    data-library-speaker-delete={speaker.id}
                                    disabled={busyId === speaker.id}
                                    onClick={() => void removeSpeaker(speaker)}
                                    className={btnGhost}
                                >
                                    {t('dashboard.speakersPage.delete')}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </DashboardShell>
        </>
    );
}
