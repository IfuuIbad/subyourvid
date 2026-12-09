import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import { LanguageToggle } from '../components/LanguageToggle';
import { ThemeToggle } from '../components/ThemeToggle';
import { intlLocale, useT } from '../i18n';
import { formatDate, formatNumber, formatTimeShort } from '../lib/format';
import { loadProjects } from '../lib/projectApi';
import type { Project } from '../types/editor';
import { toSeconds } from '../../../lib/time';

function UploadDropzone() {
    const t = useT();
    const [dragging, setDragging] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [failed, setFailed] = useState(false);

    // XHR instead of fetch: only its upload events carry progress.
    const upload = (file: File) => {
        setFailed(false);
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
                setFailed(true);
                return;
            }
            router.visit(`/editor?project=${created.id}`);
        };
        request.onerror = () => {
            setProgress(null);
            setFailed(true);
        };
        const form = new FormData();
        form.append('video', file);
        setProgress(0);
        request.send(form);
    };

    return (
        <label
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
                    {failed && <p className="text-xs text-accent">{t('dashboard.uploadError')}</p>}
                </>
            ) : (
                <>
                    <p className="text-sm font-medium text-ink">{t('dashboard.uploading', { percent: progress })}</p>
                    <div className="mt-1 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
                    </div>
                </>
            )}
        </label>
    );
}

export default function Dashboard() {
    const t = useT();
    const [projects, setProjects] = useState<Project[] | null>(null);

    useEffect(() => {
        let cancelled = false;
        loadProjects()
            .then((loaded) => {
                if (!cancelled) setProjects(loaded);
            })
            .catch(() => {
                if (!cancelled) setProjects([]);
            });
        return () => {
            cancelled = true;
        };
    }, []);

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
                    </div>
                </header>

                <main className="mx-auto max-w-5xl space-y-6 px-6 py-8">
                    <div className="flex items-baseline justify-between">
                        <h1 className="text-xl font-medium">{t('dashboard.title')}</h1>
                        <p className="text-xs text-muted">
                            {t('dashboard.count', { count: formatNumber(projects?.length ?? 0, intlLocale()) })}
                        </p>
                    </div>

                    <UploadDropzone />

                    {projects !== null && projects.length === 0 && (
                        <p className="rounded-md border border-dashed border-line px-6 py-10 text-center text-sm text-muted">
                            {t('dashboard.empty')}
                        </p>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {(projects ?? []).map((project) => (
                            <Link
                                key={project.id}
                                href={`/editor?project=${project.id}`}
                                className="group rounded-md border border-line bg-panel p-4 hover:border-accent"
                            >
                                <h2 className="text-sm font-medium group-hover:text-accent">{project.name}</h2>
                                <p className="mt-2 text-xs text-muted">
                                    {formatTimeShort(toSeconds(project.fps, project.durationFrames))} · {project.width}×
                                    {project.height}
                                </p>
                                <p className="mt-1 text-xs text-muted">{formatDate(project.createdAt, intlLocale())}</p>
                            </Link>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
