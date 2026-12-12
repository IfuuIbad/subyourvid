import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import { LanguageToggle } from '../components/LanguageToggle';
import { ThemeToggle } from '../components/ThemeToggle';
import { TourOverlay } from '../components/TourOverlay';
import { WelcomeSplash } from '../components/WelcomeSplash';
import { intlLocale, useT } from '../i18n';
import { btnGhost, btnSecondary } from '../lib/buttons';
import { failureKey } from '../lib/errors';
import { formatDate, formatNumber, formatTimeShort } from '../lib/format';
import { loadProjects } from '../lib/projectApi';
import { clearTourStep, flagProjectJustCreated, isWelcomeSeen, markWelcomeSeen } from '../lib/tour';
import type { Project } from '../types/editor';
import { toSeconds } from '../../../lib/time';

function UploadDropzone() {
    const t = useT();
    const [dragging, setDragging] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [failStatus, setFailStatus] = useState<number | null | undefined>(undefined);
    const lastFileRef = useRef<File | null>(null);

    // XHR instead of fetch: only its upload events carry progress.
    const upload = (file: File) => {
        lastFileRef.current = file;
        setFailStatus(undefined);
        const request = new XMLHttpRequest();
        request.open('POST', '/api/projects');
        request.upload.onprogress = (event) => {
            if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
        };
        request.onload = () => {
            let created: { id?: number } = {};
            try {
                created = JSON.parse(request.responseText) as { id?: number };
            } catch {
                // non-JSON body: handled as failure below
            }
            if (request.status !== 201 || typeof created.id !== 'number') {
                setProgress(null);
                setFailStatus(request.status);
                return;
            }
            flagProjectJustCreated();
            router.visit(`/editor?project=${created.id}`);
        };
        request.onerror = () => {
            setProgress(null);
            setFailStatus(null);
        };
        const form = new FormData();
        form.append('video', file);
        setProgress(0);
        request.send(form);
    };

    return (
        <div className="space-y-2">
            <label
                data-tour="dropzone"
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-6 py-10 text-center transition-colors ${
                    dragging ? 'border-accent bg-accent/5' : 'border-line hover:border-muted'
                }`}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    const file = event.dataTransfer.files?.[0];
                    if (file) upload(file);
                }}
            >
                <input
                    type="file"
                    accept="video/*"
                    data-upload-input
                    className="sr-only"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) upload(file);
                    }}
                />
                {progress === null ? (
                    <>
                        <p className="text-sm font-medium text-ink">{t('dashboard.dropTitle')}</p>
                        <p className="text-xs text-muted">{t('dashboard.dropHint')}</p>
                    </>
                ) : (
                    <>
                        <p className="text-sm font-medium text-ink">
                            {t('dashboard.uploading', { percent: progress })}
                        </p>
                        <div className="mt-1 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
                        </div>
                    </>
                )}
            </label>

            {progress === null && failStatus !== undefined && (
                <div className="space-y-1 rounded-md border border-line bg-panel px-4 py-3 text-center">
                    <p className="text-xs font-medium text-red-500">{t('dashboard.uploadError')}</p>
                    <p className="text-xs text-muted">{t(failureKey(failStatus))}</p>
                    {lastFileRef.current && (
                        <button
                            type="button"
                            onClick={() => upload(lastFileRef.current!)}
                            className="rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                        >
                            {t('dashboard.uploadRetry')}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

export function ProjectThumbnail({ project }: { project: Project }) {
    const [broken, setBroken] = useState(false);

    if (!project.thumbnailSrc || broken) {
        return (
            <div className="flex aspect-video items-center justify-center rounded-sm bg-line/40 text-muted">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="5" width="18" height="14" rx="1.5" />
                    <path d="M8 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
                </svg>
            </div>
        );
    }

    return (
        <img
            src={project.thumbnailSrc}
            alt=""
            loading="lazy"
            className="aspect-video w-full rounded-sm object-cover"
            onError={() => setBroken(true)}
        />
    );
}

/** "⋯" header menu: currently a single re-trigger entry for the welcome splash. */
function HeaderMenu({ onShowWelcome }: { onShowWelcome: () => void }) {
    const t = useT();
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                data-header-menu
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className={btnGhost}
            >
                {t('header.menu')}
            </button>
            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-10 mt-1 min-w-max rounded-md border border-line bg-panel p-1 shadow-lg"
                >
                    <button
                        type="button"
                        role="menuitem"
                        data-welcome-show
                        onClick={() => {
                            setOpen(false);
                            onShowWelcome();
                        }}
                        className="block w-full rounded-sm px-2 py-1 text-left text-xs text-ink hover:bg-surface"
                    >
                        {t('welcome.show')}
                    </button>
                </div>
            )}
        </div>
    );
}

export default function Dashboard() {
    const t = useT();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>('loading');
    const [reloadTick, setReloadTick] = useState(0);
    const [showWelcome, setShowWelcome] = useState(false);
    const [showTour, setShowTour] = useState(false);

    useEffect(() => {
        if (!isWelcomeSeen()) setShowWelcome(true);
    }, []);

    useEffect(() => {
        let cancelled = false;
        setLoadState('loading');
        loadProjects()
            .then((loaded) => {
                if (cancelled) return;
                setProjects(loaded);
                setLoadState('ready');
            })
            .catch(() => {
                if (cancelled) return;
                setProjects([]);
                setLoadState('error');
            });
        return () => {
            cancelled = true;
        };
    }, [reloadTick]);

    return (
        <>
            <Head title={t('dashboard.title')} />

            <div className="min-h-screen bg-surface text-ink">
                <header className="flex items-center justify-between border-b border-line bg-panel px-6 py-3">
                    <Link href="/" className="text-sm font-medium hover:text-accent">
                        SubYourVid
                    </Link>
                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                        <ThemeToggle />
                        <HeaderMenu onShowWelcome={() => setShowWelcome(true)} />
                    </div>
                </header>

                <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
                    <div className="flex items-baseline justify-between">
                        <h1 className="text-xl font-medium">{t('dashboard.title')}</h1>
                        <p className="text-xs text-muted">
                            {loadState === 'loading'
                                ? t('dashboard.loading')
                                : loadState === 'ready'
                                  ? t('dashboard.count', { count: formatNumber(projects.length, intlLocale()) })
                                  : ''}
                        </p>
                    </div>

                    <UploadDropzone />

                    {loadState === 'loading' && (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
                            {[0, 1, 2].map((index) => (
                                <div
                                    key={index}
                                    className="h-20 animate-pulse rounded-md border border-line bg-panel/60"
                                />
                            ))}
                        </div>
                    )}

                    {loadState === 'error' && (
                        <div className="space-y-2 rounded-md border border-line px-6 py-8 text-center">
                            <p className="text-sm font-medium text-ink">{t('dashboard.loadError')}</p>
                            <button
                                type="button"
                                onClick={() => setReloadTick((tick) => tick + 1)}
                                className="rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                            >
                                {t('error.retry')}
                            </button>
                        </div>
                    )}

                    {loadState === 'ready' && projects.length === 0 && (
                        <div className="rounded-md border border-dashed border-line px-6 py-10 text-center">
                            <p className="text-sm font-medium text-ink">{t('dashboard.emptyTitle')}</p>
                            <p className="mt-1 text-xs text-muted">{t('dashboard.emptyHint')}</p>
                            <button
                                type="button"
                                data-tour-start
                                onClick={() => {
                                    clearTourStep();
                                    setShowTour(true);
                                }}
                                className={`mt-3 ${btnSecondary}`}
                            >
                                {t('tour.start')}
                            </button>
                        </div>
                    )}

                    {loadState === 'ready' && projects.length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {projects.map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/editor?project=${project.id}`}
                                    className="group rounded-md border border-line bg-panel p-4 hover:border-accent"
                                >
                                    <ProjectThumbnail project={project} />
                                    <h2 className="mt-3 text-sm font-medium group-hover:text-accent">{project.name}</h2>
                                    <p className="mt-2 text-xs text-muted">
                                        {formatTimeShort(toSeconds(project.fps, project.durationFrames))} ·{' '}
                                        {project.width}×{project.height}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        {formatDate(project.createdAt, intlLocale())}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {showWelcome && (
                <WelcomeSplash
                    hasProject={projects.length > 0}
                    onUpload={() => {
                        markWelcomeSeen();
                        setShowWelcome(false);
                        document.querySelector<HTMLInputElement>('[data-upload-input]')?.click();
                    }}
                    onStartTour={() => {
                        markWelcomeSeen();
                        setShowWelcome(false);
                        clearTourStep();
                        setShowTour(true);
                    }}
                    onOpenLast={() => {
                        markWelcomeSeen();
                        setShowWelcome(false);
                        if (projects[0]) router.visit(`/editor?project=${projects[0].id}`);
                    }}
                    onSkip={() => {
                        markWelcomeSeen();
                        setShowWelcome(false);
                    }}
                />
            )}
            {showTour && <TourOverlay onClose={() => setShowTour(false)} />}
        </>
    );
}
