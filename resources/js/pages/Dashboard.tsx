import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import { DashboardShell } from '../components/dashboard/DashboardShell';
import { TourOverlay } from '../components/TourOverlay';
import { WelcomeSplash } from '../components/WelcomeSplash';
import { intlLocale, useT, type MessageKey } from '../i18n';
import { btnBase, btnDanger, btnGhost, btnSecondary } from '../lib/buttons';
import { defaultLayoutsFor } from '../lib/export';
import { failureKey } from '../lib/errors';
import { formatDate, formatNumber, formatTimeShort } from '../lib/format';
import { deleteProject, duplicateProject, loadProjects } from '../lib/projectApi';
import { builtinTemplatePacks, getDefaultStartingStyle, readUserPacks } from '../lib/templates';
import { clearTourStep, isWelcomeSeen, markWelcomeSeen } from '../lib/tour';
import { uploadProjectVideo } from '../lib/upload';
import type { Project, ProjectStatus } from '../types/editor';
import { toSeconds } from '../../../lib/time';
import type { TextStyle } from '../../../lib/style';

type ViewMode = 'grid' | 'list';
type SortKey = 'recent' | 'name';
type StatusFilter = ProjectStatus | 'all';

const STATUS_ORDER: ProjectStatus[] = ['draft', 'transcribing', 'ready', 'exported', 'failed'];
const STATUS_BADGE_STYLE: Record<ProjectStatus, string> = {
    draft: 'bg-surface-2 text-muted',
    transcribing: 'bg-accent-subtle text-accent-text',
    ready: 'bg-surface-3 text-ink',
    exported: 'bg-success-subtle text-success',
    failed: 'bg-danger-subtle text-danger',
};

/** Applies a starting style template to a just-created project's subtitle document. */
export async function applyStartingStyle(projectId: number, baseStyle: TextStyle): Promise<void> {
    try {
        const response = await fetch(`/api/projects/${projectId}/subtitle`);
        if (!response.ok) return;
        const document: unknown = await response.json();
        await fetch(`/api/projects/${projectId}/subtitle`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...(document as Record<string, unknown>), baseStyle }),
        });
    } catch {
        // best-effort: the project still opens fine with the default style
    }
}

function UploadDropzone() {
    const t = useT();
    const [dragging, setDragging] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [failStatus, setFailStatus] = useState<number | null | undefined>(undefined);
    const [templateId, setTemplateId] = useState('');
    const lastFileRef = useRef<File | null>(null);

    const templates = useMemo(() => {
        const builtins = builtinTemplatePacks().map(({ id, pack }) => ({
            id,
            label: t(`template.pack.${id}` as MessageKey),
            baseStyle: pack.baseStyle,
        }));
        const user = readUserPacks().map((pack) => ({
            id: `user:${pack.name}`,
            label: pack.name,
            baseStyle: pack.baseStyle,
        }));
        return [...builtins, ...user];
    }, [t]);

    const upload = (file: File) => {
        lastFileRef.current = file;
        setFailStatus(undefined);
        setProgress(0);
        const chosen = templates.find((entry) => entry.id === templateId);
        const styleToApply = chosen?.baseStyle ?? (templateId === '' ? getDefaultStartingStyle() : null);
        uploadProjectVideo(
            file,
            {
                onProgress: setProgress,
                onFail: (status) => {
                    setProgress(null);
                    setFailStatus(status);
                },
            },
            styleToApply ? (id) => applyStartingStyle(id, styleToApply) : undefined,
        );
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
                <label htmlFor="dashboard-template-select" className="text-muted">
                    {t('dashboard.template.label')}
                </label>
                <select
                    id="dashboard-template-select"
                    data-template-select
                    value={templateId}
                    onChange={(event) => setTemplateId(event.target.value)}
                    className="h-7 rounded-sm border border-line bg-surface-2 px-2"
                >
                    <option value="">{t('dashboard.template.none')}</option>
                    {templates.map((entry) => (
                        <option key={entry.id} value={entry.id}>
                            {entry.label}
                        </option>
                    ))}
                </select>
            </div>
            <label
                data-tour="dropzone"
                className={`flex min-h-11 cursor-pointer flex-wrap items-center gap-2.5 rounded-md border border-dashed px-3 py-2 text-sm text-secondary transition-colors ${
                    dragging ? 'border-accent bg-accent-subtle' : 'border-strong hover:border-accent-border'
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
                <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 flex-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M8 10.5V2.5M5 5.5l3-3 3 3M2.5 10v2.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10" />
                </svg>
                {progress === null ? (
                    <>
                        <span>{t('dashboard.dropTitle')}</span>
                        <span className="font-mono text-xs text-muted">{t('dashboard.dropHint')}</span>
                    </>
                ) : (
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                        {t('dashboard.uploading', { percent: progress })}
                        <span className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
                            <span className="block h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
                        </span>
                    </span>
                )}
                <span className="flex-1" />
                <button type="button" className={btnSecondary}>
                    {t('dashboard.dropBrowse')}
                </button>
            </label>

            {progress === null && failStatus !== undefined && (
                <div className="space-y-1 rounded-md border border-line bg-panel px-4 py-3 text-center">
                    <p className="text-xs font-medium text-danger">{t('dashboard.uploadError')}</p>
                    <p className="text-xs text-muted">{t(failureKey(failStatus))}</p>
                    {lastFileRef.current && (
                        <button type="button" onClick={() => upload(lastFileRef.current!)} className={btnSecondary}>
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
            <div className="flex aspect-video items-center justify-center rounded-xs bg-line/40 text-muted">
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
            className="aspect-video w-full rounded-xs object-cover"
            onError={() => setBroken(true)}
        />
    );
}

function SortMenu({ sort, onChange }: { sort: SortKey; onChange: (sort: SortKey) => void }) {
    const t = useT();
    const [open, setOpen] = useState(false);
    const label = sort === 'recent' ? t('dashboard.sort.recent') : t('dashboard.sort.name');

    return (
        <div className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                onClick={() => setOpen((current) => !current)}
                className="inline-flex h-7 items-center gap-1.5 rounded-sm border border-line bg-surface-2 px-2 text-xs"
            >
                <span className="text-muted">{t('dashboard.sort.label')}</span>
                {label}
            </button>
            {open && (
                <div
                    role="listbox"
                    className="absolute right-0 z-10 mt-1 min-w-max rounded-md border border-line bg-panel p-1 shadow-lg"
                >
                    {(['recent', 'name'] as const).map((option) => (
                        <button
                            key={option}
                            type="button"
                            role="option"
                            aria-selected={sort === option}
                            onClick={() => {
                                onChange(option);
                                setOpen(false);
                            }}
                            className="block w-full rounded-sm px-2 py-1 text-left text-xs hover:bg-surface"
                        >
                            {option === 'recent' ? t('dashboard.sort.recent') : t('dashboard.sort.name')}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function ViewToggle({ view, onChange }: { view: ViewMode; onChange: (view: ViewMode) => void }) {
    const t = useT();
    return (
        <div className="inline-flex gap-0.5">
            <button
                type="button"
                aria-label={t('dashboard.view.grid')}
                aria-pressed={view === 'grid'}
                onClick={() => onChange('grid')}
                className={`flex h-7 w-7 items-center justify-center rounded-sm ${view === 'grid' ? 'bg-surface-3 text-ink' : 'text-secondary'}`}
            >
                <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    aria-hidden="true"
                >
                    <rect x="2" y="2" width="5" height="5" rx="1" />
                    <rect x="9" y="2" width="5" height="5" rx="1" />
                    <rect x="2" y="9" width="5" height="5" rx="1" />
                    <rect x="9" y="9" width="5" height="5" rx="1" />
                </svg>
            </button>
            <button
                type="button"
                aria-label={t('dashboard.view.list')}
                aria-pressed={view === 'list'}
                onClick={() => onChange('list')}
                className={`flex h-7 w-7 items-center justify-center rounded-sm ${view === 'list' ? 'bg-surface-3 text-ink' : 'text-secondary'}`}
            >
                <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <path d="M2 4h12M2 8h12M2 12h12" />
                </svg>
            </button>
        </div>
    );
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
    const t = useT();
    return (
        <span
            className={`inline-flex shrink-0 items-center rounded-xs px-1.5 py-0.5 text-[10px] font-medium tracking-wide uppercase ${STATUS_BADGE_STYLE[status]}`}
        >
            {t(`dashboard.status.${status}`)}
        </span>
    );
}

function StatusFilterTabs({
    counts,
    value,
    onChange,
}: {
    counts: Record<StatusFilter, number>;
    value: StatusFilter;
    onChange: (status: StatusFilter) => void;
}) {
    const t = useT();
    const options: StatusFilter[] = ['all', ...STATUS_ORDER];

    return (
        <div role="tablist" aria-label={t('dashboard.status.filterLabel')} className="flex flex-wrap gap-1">
            {options.map((option) => (
                <button
                    key={option}
                    type="button"
                    role="tab"
                    aria-selected={value === option}
                    onClick={() => onChange(option)}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-sm border px-2 text-xs ${
                        value === option
                            ? 'border-accent-border bg-accent-subtle text-accent-text'
                            : 'border-line text-secondary hover:border-strong'
                    }`}
                >
                    {option === 'all' ? t('dashboard.status.all') : t(`dashboard.status.${option}`)}
                    <span className="font-mono text-[10px] text-muted">{counts[option]}</span>
                </button>
            ))}
        </div>
    );
}

/** Toolbar shown instead of sort/view while bulk-selecting projects. */
function SelectionBar({
    selectedCount,
    busy,
    onSelectAll,
    onExport,
    onDelete,
    onCancel,
}: {
    selectedCount: number;
    busy: 'deleting' | 'exporting' | null;
    onSelectAll: () => void;
    onExport: () => void;
    onDelete: () => void;
    onCancel: () => void;
}) {
    const t = useT();
    return (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface-2 px-3 py-2 text-xs">
            <button type="button" onClick={onSelectAll} className="font-medium text-accent-text hover:underline">
                {t('dashboard.select.all')}
            </button>
            <span className="text-muted">{t('dashboard.select.count', { count: selectedCount })}</span>
            <span className="flex-1" />
            <button
                type="button"
                disabled={selectedCount === 0 || busy !== null}
                onClick={onExport}
                className={btnSecondary}
            >
                {busy === 'exporting' ? t('dashboard.select.exporting') : t('dashboard.select.export')}
            </button>
            <button
                type="button"
                disabled={selectedCount === 0 || busy !== null}
                onClick={onDelete}
                className={btnDanger}
            >
                {busy === 'deleting' ? t('dashboard.select.deleting') : t('dashboard.select.delete')}
            </button>
            <button type="button" onClick={onCancel} className={btnGhost}>
                {t('dashboard.select.cancel')}
            </button>
        </div>
    );
}

function ProjectMeta({ project }: { project: Project }) {
    return (
        <p className="mt-1 text-xs text-muted">
            {formatTimeShort(toSeconds(project.fps, project.durationFrames))} Â· {project.width}Ã—{project.height} Â·{' '}
            {formatDate(project.createdAt, intlLocale())}
        </p>
    );
}

/** Per-card "â‹¯" menu: duplicate + delete, inline next to the title (artifact's kebab slot). */
function ProjectCardMenu({
    project,
    duplicating,
    onDuplicate,
    onDelete,
}: {
    project: Project;
    duplicating: boolean;
    onDuplicate: () => void;
    onDelete: () => void;
}) {
    const t = useT();
    const [open, setOpen] = useState(false);

    return (
        <div className="relative shrink-0">
            <button
                type="button"
                data-card-menu={project.id}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t('dashboard.card.menu')}
                onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setOpen((current) => !current);
                }}
                className="flex h-5 w-5 items-center justify-center rounded-xs text-muted hover:bg-surface-3 hover:text-ink"
            >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                    <circle cx="3.5" cy="8" r="1.2" />
                    <circle cx="8" cy="8" r="1.2" />
                    <circle cx="12.5" cy="8" r="1.2" />
                </svg>
            </button>
            {open && (
                <div
                    role="menu"
                    onClick={(event) => event.stopPropagation()}
                    className="absolute right-0 z-10 mt-1 min-w-max space-y-0.5 rounded-md border border-line bg-panel p-1 shadow-lg"
                >
                    <button
                        type="button"
                        role="menuitem"
                        data-duplicate-project={project.id}
                        disabled={duplicating}
                        onClick={(event) => {
                            event.preventDefault();
                            setOpen(false);
                            onDuplicate();
                        }}
                        className="block w-full rounded-sm px-2 py-1 text-left text-xs text-ink hover:bg-surface"
                    >
                        {duplicating ? t('dashboard.duplicate.busy') : t('dashboard.duplicate.action')}
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        data-delete-project={project.id}
                        onClick={(event) => {
                            event.preventDefault();
                            setOpen(false);
                            onDelete();
                        }}
                        className="block w-full rounded-sm px-2 py-1 text-left text-xs text-danger hover:bg-danger/10"
                    >
                        {t('dashboard.card.delete')}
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
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<SortKey>('recent');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [view, setView] = useState<ViewMode>('grid');
    const [selectMode, setSelectMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [bulkBusy, setBulkBusy] = useState<'deleting' | 'exporting' | null>(null);
    const [bulkMessage, setBulkMessage] = useState<string | null>(null);
    const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
    const [libraryCount, setLibraryCount] = useState<number | null>(null);
    const [duplicatingId, setDuplicatingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [confirmDeleteProject, setConfirmDeleteProject] = useState<Project | null>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isWelcomeSeen()) setShowWelcome(true);
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const [debouncedSearch, setDebouncedSearch] = useState('');
    useEffect(() => {
        const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
        return () => window.clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        setLoadState('loading');
        loadProjects(debouncedSearch)
            .then((loaded) => {
                if (cancelled) return;
                setProjects(loaded);
                if (debouncedSearch === '') setLibraryCount(loaded.length);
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
    }, [reloadTick, debouncedSearch]);

    const statusCounts = useMemo(() => {
        const counts = { all: projects.length } as Record<StatusFilter, number>;
        for (const status of STATUS_ORDER) counts[status] = 0;
        for (const project of projects) counts[project.status] += 1;
        return counts;
    }, [projects]);

    const visibleProjects = useMemo(() => {
        const filtered =
            statusFilter === 'all' ? projects : projects.filter((project) => project.status === statusFilter);
        return [...filtered].sort((a, b) =>
            sort === 'name' ? a.name.localeCompare(b.name, intlLocale()) : b.createdAt.localeCompare(a.createdAt),
        );
    }, [projects, statusFilter, sort]);

    const toggleSelected = (id: number) => {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectAllVisible = () => {
        setSelectedIds((current) =>
            current.size === visibleProjects.length ? new Set() : new Set(visibleProjects.map((project) => project.id)),
        );
    };

    const exitSelectMode = () => {
        setSelectMode(false);
        setSelectedIds(new Set());
        setBulkMessage(null);
    };

    const bulkExport = async () => {
        const targets = visibleProjects.filter((project) => selectedIds.has(project.id));
        setBulkBusy('exporting');
        setBulkMessage(null);
        let failed = 0;
        await Promise.all(
            targets.map(async (project) => {
                try {
                    const response = await fetch(`/api/projects/${project.id}/export-jobs`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ kinds: defaultLayoutsFor(project.width, project.height) }),
                    });
                    if (!response.ok) failed += 1;
                } catch {
                    failed += 1;
                }
            }),
        );
        setBulkBusy(null);
        setBulkMessage(
            failed === 0
                ? t('dashboard.select.exportStarted', { count: targets.length })
                : t('dashboard.select.exportError', { count: failed }),
        );
    };

    const bulkDelete = async () => {
        const targets = visibleProjects.filter((project) => selectedIds.has(project.id));
        setConfirmBulkDelete(false);
        setBulkBusy('deleting');
        setBulkMessage(null);
        let failed = 0;
        const deletedIds = new Set<number>();
        for (const project of targets) {
            try {
                await deleteProject(project.id);
                deletedIds.add(project.id);
            } catch {
                failed += 1;
            }
        }
        setProjects((current) => current.filter((project) => !deletedIds.has(project.id)));
        setLibraryCount((current) => (current === null ? current : current - deletedIds.size));
        setSelectedIds((current) => new Set([...current].filter((id) => !deletedIds.has(id))));
        if (deletedIds.size > 0) setReloadTick((tick) => tick + 1);
        setBulkBusy(null);
        if (failed > 0) setBulkMessage(t('dashboard.select.deleteError', { count: failed }));
        if (deletedIds.size === targets.length) exitSelectMode();
    };

    const duplicateOne = async (project: Project) => {
        setDuplicatingId(project.id);
        setBulkMessage(null);
        try {
            const created = await duplicateProject(project.id);
            setReloadTick((tick) => tick + 1);
            setBulkMessage(t('dashboard.duplicate.success', { name: created.name }));
        } catch {
            setBulkMessage(t('dashboard.duplicate.error'));
        } finally {
            setDuplicatingId(null);
        }
    };

    const deleteOne = async (project: Project) => {
        setConfirmDeleteProject(null);
        setDeletingId(project.id);
        setBulkMessage(null);
        try {
            await deleteProject(project.id);
            setProjects((current) => current.filter((entry) => entry.id !== project.id));
            setLibraryCount((current) => (current === null ? current : current - 1));
            setReloadTick((tick) => tick + 1);
        } catch {
            setBulkMessage(t('dashboard.card.deleteError'));
        } finally {
            setDeletingId(null);
        }
    };

    const renderCard = (project: Project, layout: 'grid' | 'list') => {
        const menu = (
            <ProjectCardMenu
                project={project}
                duplicating={duplicatingId === project.id}
                onDuplicate={() => void duplicateOne(project)}
                onDelete={() => setConfirmDeleteProject(project)}
            />
        );
        if (layout === 'list') {
            return (
                <Link
                    key={project.id}
                    href={`/editor?project=${project.id}`}
                    onClick={(event) => {
                        if (!selectMode) return;
                        event.preventDefault();
                        toggleSelected(project.id);
                    }}
                    className="group flex items-center gap-3 p-2 hover:bg-surface-3"
                >
                    {selectMode && (
                        <input
                            type="checkbox"
                            checked={selectedIds.has(project.id)}
                            onChange={() => toggleSelected(project.id)}
                            onClick={(event) => event.stopPropagation()}
                            aria-label={t('dashboard.select.checkbox', { name: project.name })}
                            className="h-4 w-4 flex-none accent-accent"
                        />
                    )}
                    <div className="w-16 flex-none">
                        <ProjectThumbnail project={project} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                            <h2 className="min-w-0 truncate text-sm font-medium group-hover:text-accent-text">
                                {project.name}
                            </h2>
                            <StatusBadge status={project.status} />
                            {!selectMode && menu}
                        </div>
                        <ProjectMeta project={project} />
                    </div>
                </Link>
            );
        }
        return (
            <Link
                key={project.id}
                href={`/editor?project=${project.id}`}
                onClick={(event) => {
                    if (!selectMode) return;
                    event.preventDefault();
                    toggleSelected(project.id);
                }}
                className={`group relative flex flex-col rounded-md border bg-panel hover:border-strong ${
                    selectMode && selectedIds.has(project.id) ? 'border-accent' : 'border-line'
                }`}
            >
                {selectMode && (
                    <input
                        type="checkbox"
                        checked={selectedIds.has(project.id)}
                        onChange={() => toggleSelected(project.id)}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={t('dashboard.select.checkbox', { name: project.name })}
                        className="absolute top-2 left-2 z-10 h-4 w-4 accent-accent"
                    />
                )}
                <div className="overflow-hidden rounded-t-md">
                    <ProjectThumbnail project={project} />
                </div>
                <div className="space-y-1 p-3">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold group-hover:text-accent-text">
                            {project.name}
                        </h2>
                        <StatusBadge status={project.status} />
                        {!selectMode && menu}
                    </div>
                    <ProjectMeta project={project} />
                </div>
            </Link>
        );
    };

    return (
        <>
            <Head title={t('dashboard.title')} />

            <DashboardShell
                active="projects"
                search={search}
                onSearchChange={setSearch}
                searchRef={searchRef}
                projectCount={libraryCount}
                onShowWelcome={() => setShowWelcome(true)}
                refreshSignal={reloadTick}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">{t('dashboard.title')}</h1>
                        <span className="font-mono text-sm text-muted">
                            {libraryCount !== null ? formatNumber(libraryCount, intlLocale()) : ''}
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <SortMenu sort={sort} onChange={setSort} />
                        <ViewToggle view={view} onChange={setView} />
                        {!selectMode && projects.length > 0 && (
                            <button type="button" onClick={() => setSelectMode(true)} className={btnSecondary}>
                                {t('dashboard.select.enter')}
                            </button>
                        )}
                    </div>
                </div>

                {selectMode && (
                    <SelectionBar
                        selectedCount={selectedIds.size}
                        busy={bulkBusy}
                        onSelectAll={selectAllVisible}
                        onExport={bulkExport}
                        onDelete={() => setConfirmBulkDelete(true)}
                        onCancel={exitSelectMode}
                    />
                )}

                {bulkMessage && <p className="text-xs text-secondary">{bulkMessage}</p>}

                {loadState === 'ready' && projects.length > 0 && (
                    <StatusFilterTabs counts={statusCounts} value={statusFilter} onChange={setStatusFilter} />
                )}

                <UploadDropzone />

                {loadState === 'loading' && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
                        {[0, 1, 2].map((index) => (
                            <div key={index} className="h-20 animate-pulse rounded-md border border-line bg-panel/60" />
                        ))}
                    </div>
                )}

                {loadState === 'error' && (
                    <div className="space-y-2 rounded-md border border-line px-6 py-8 text-center">
                        <p className="text-sm font-medium text-ink">{t('dashboard.loadError')}</p>
                        <button
                            type="button"
                            onClick={() => setReloadTick((tick) => tick + 1)}
                            className={btnSecondary}
                        >
                            {t('error.retry')}
                        </button>
                    </div>
                )}

                {loadState === 'ready' && projects.length === 0 && debouncedSearch !== '' && (
                    <div className="rounded-md border border-dashed border-line px-6 py-10 text-center">
                        <p className="text-sm font-medium text-ink">
                            {t('dashboard.search.noResults', { query: debouncedSearch })}
                        </p>
                    </div>
                )}

                {loadState === 'ready' && projects.length === 0 && debouncedSearch === '' && (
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

                {loadState === 'ready' && projects.length > 0 && view === 'grid' && (
                    <div
                        className="grid gap-4"
                        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
                    >
                        {visibleProjects.map((project) => renderCard(project, 'grid'))}
                    </div>
                )}

                {loadState === 'ready' && projects.length > 0 && view === 'list' && (
                    <div className="divide-y divide-subtle rounded-md border border-line">
                        {visibleProjects.map((project) => renderCard(project, 'list'))}
                    </div>
                )}
            </DashboardShell>

            {showWelcome && (
                <WelcomeSplash
                    hasProject={(libraryCount ?? 0) > 0}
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

            {confirmBulkDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
                    <div className="w-full max-w-sm space-y-3 rounded-md border border-danger/40 bg-panel p-4 shadow-e2">
                        <h2 className="text-sm font-semibold text-ink">
                            {t('dashboard.select.confirmTitle', { count: selectedIds.size })}
                        </h2>
                        <p className="text-xs text-muted">{t('dashboard.select.confirmBody')}</p>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setConfirmBulkDelete(false)} className={btnSecondary}>
                                {t('dashboard.select.confirmCancel')}
                            </button>
                            <button
                                type="button"
                                onClick={bulkDelete}
                                className={`${btnBase} border border-danger/60 bg-danger/10 px-3 py-1.5 text-danger hover:bg-danger/20`}
                            >
                                {t('dashboard.select.confirmDelete')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {confirmDeleteProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
                    <div className="w-full max-w-sm space-y-3 rounded-md border border-danger/40 bg-panel p-4 shadow-e2">
                        <h2 className="text-sm font-semibold text-ink">
                            {t('dashboard.card.confirmTitle', { name: confirmDeleteProject.name })}
                        </h2>
                        <p className="text-xs text-muted">{t('dashboard.card.confirmBody')}</p>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmDeleteProject(null)}
                                className={btnSecondary}
                            >
                                {t('dashboard.card.confirmCancel')}
                            </button>
                            <button
                                type="button"
                                disabled={deletingId === confirmDeleteProject.id}
                                onClick={() => void deleteOne(confirmDeleteProject)}
                                className={`${btnBase} border border-danger/60 bg-danger/10 px-3 py-1.5 text-danger hover:bg-danger/20`}
                            >
                                {t('dashboard.card.confirmDelete')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
