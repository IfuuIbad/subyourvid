import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';

import { LanguageToggle } from '../components/LanguageToggle';
import { ThemeToggle } from '../components/ThemeToggle';
import { intlLocale, useT } from '../i18n';
import { formatDate, formatNumber, formatTimeShort } from '../lib/format';
import type { Project } from '../types/editor';

function UploadDropzone() {
    const t = useT();
    const [dragging, setDragging] = useState(false);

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
            }}
        >
            <input type="file" accept="video/*" className="sr-only" />
            <p className="text-sm font-medium text-ink">{t('dashboard.dropTitle')}</p>
            <p className="text-xs text-muted">{t('dashboard.dropHint')}</p>
        </label>
    );
}

export default function Dashboard() {
    const t = useT();

    const mockProjects: Project[] = [
        {
            id: 1,
            name: t('mock.project1'),
            duration: 225,
            updatedAt: '2026-12-08',
            status: 'draft',
            fps: { numerator: 30, denominator: 1 },
        },
        {
            id: 2,
            name: t('mock.project2'),
            duration: 3120,
            updatedAt: '2026-12-05',
            status: 'review',
            fps: { numerator: 30, denominator: 1 },
        },
        {
            id: 3,
            name: t('mock.project3'),
            duration: 480,
            updatedAt: '2026-11-28',
            status: 'exported',
            fps: { numerator: 30, denominator: 1 },
        },
    ];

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
                            {t('dashboard.count', { count: formatNumber(mockProjects.length, intlLocale()) })}
                        </p>
                    </div>

                    <UploadDropzone />

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {mockProjects.map((project) => (
                            <Link
                                key={project.id}
                                href="/editor"
                                className="group rounded-md border border-line bg-panel p-4 hover:border-accent"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <h2 className="text-sm font-medium group-hover:text-accent">{project.name}</h2>
                                    <span className="shrink-0 rounded-sm border border-line px-1.5 py-0.5 text-[10px] tracking-wide text-muted uppercase">
                                        {t(`status.${project.status}`)}
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-muted">
                                    {formatTimeShort(project.duration)} · {formatDate(project.updatedAt, intlLocale())}
                                </p>
                            </Link>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
