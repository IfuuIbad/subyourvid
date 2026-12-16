import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import { ThemeToggle } from '../components/ThemeToggle';
import { TourOverlay } from '../components/TourOverlay';
import { WelcomeSplash } from '../components/WelcomeSplash';
import { intlLocale, setLocale, useLocale, useT, type MessageKey } from '../i18n';
import { btnBase, btnDanger, btnGhost, btnPrimary, btnSecondary } from '../lib/buttons';
import { defaultLayoutsFor, hasActiveJobs, jobView, kindLabelKey } from '../lib/export';
import { failureKey } from '../lib/errors';
import { loadExportQueue, type ExportQueueJob } from '../lib/exportJobsApi';
import { formatBytes, formatDate, formatDateTime, formatNumber, formatTimeShort } from '../lib/format';
import { deleteProject, duplicateProject, loadProjects } from '../lib/projectApi';
import { freeProjectVideo, loadStorageUsage, type StorageUsage } from '../lib/storageApi';
import { builtinTemplatePacks, readUserPacks } from '../lib/templates';
import { clearTourStep, flagProjectJustCreated, isWelcomeSeen, markWelcomeSeen } from '../lib/tour';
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

interface InstalledModel {
    name: string;
    installed: boolean;
}

interface DeviceInfo {
    name: string;
    backend: 'vulkan' | 'cpu';
}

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
            const id = created.id;
            flagProjectJustCreated();
            const template = templates.find((entry) => entry.id === templateId);
            void (template ? applyStartingStyle(id, template.baseStyle) : Promise.resolve()).finally(() => {
                router.visit(`/editor?project=${id}`);
            });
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

/** Settings menu: theme cycling + re-triggering the welcome splash. */
function SettingsMenu({ onShowWelcome }: { onShowWelcome: () => void }) {
    const t = useT();
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                data-header-menu
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t('dashboard.settings')}
                title={t('dashboard.settings')}
                onClick={() => setOpen((current) => !current)}
                className={`${btnGhost} h-7 w-7 px-0`}
            >
                <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="8" cy="8" r="2" />
                    <path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1" />
                </svg>
            </button>
            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-10 mt-1 min-w-max space-y-1 rounded-md border border-line bg-panel p-1 shadow-lg"
                >
                    <div role="menuitem">
                        <ThemeToggle />
                    </div>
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

/** ID/EN segmented control (mockup chrome) over the shared locale store. */
function LanguageSegmented() {
    const locale = useLocale();
    const t = useT();

    return (
        <div
            role="radiogroup"
            aria-label={t('language.label')}
            className="inline-flex gap-0.5 rounded-sm border border-line bg-surface-2 p-0.5"
        >
            {(['id', 'en'] as const).map((option) => (
                <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={locale === option}
                    onClick={() => setLocale(option)}
                    className={`h-5 rounded-xs px-1.5 text-xs font-medium ${
                        locale === option ? 'bg-surface-4 text-ink' : 'text-secondary'
                    }`}
                >
                    {option.toUpperCase()}
                </button>
            ))}
        </div>
    );
}

function DevicePill({ device }: { device: DeviceInfo | null }) {
    const t = useT();
    if (!device) return null;

    return (
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-line px-2 py-0.5 text-xs text-secondary">
            <span className={`h-1.5 w-1.5 rounded-full ${device.backend === 'vulkan' ? 'bg-success' : 'bg-muted'}`} />
            {device.backend === 'vulkan'
                ? t('dashboard.device.gpu', { name: device.name })
                : t('dashboard.device.cpu', { name: device.name })}
        </span>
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

function FreeSpaceDialog({
    usage,
    freeingId,
    error,
    onFree,
    onClose,
}: {
    usage: StorageUsage;
    freeingId: number | null;
    error: string | null;
    onFree: (id: number) => void;
    onClose: () => void;
}) {
    const t = useT();
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
            <div className="w-full max-w-sm space-y-3 rounded-md border border-line bg-panel p-4 shadow-e2">
                <h2 className="text-sm font-semibold text-ink">{t('dashboard.storage.title')}</h2>
                {error && <p className="text-xs text-danger">{error}</p>}
                {usage.projects.length === 0 ? (
                    <p className="text-xs text-muted">{t('dashboard.storage.empty')}</p>
                ) : (
                    <ul className="max-h-64 space-y-1 overflow-y-auto">
                        {usage.projects.map((project) => (
                            <li key={project.id} className="flex items-center gap-2 py-1 text-xs">
                                <span className="min-w-0 flex-1 truncate">{project.name}</span>
                                <span className="font-mono text-muted">
                                    {formatBytes(project.videoBytes, intlLocale())}
                                </span>
                                {project.canFreeSpace ? (
                                    <button
                                        type="button"
                                        disabled={freeingId === project.id}
                                        onClick={() => onFree(project.id)}
                                        className={btnSecondary}
                                    >
                                        {freeingId === project.id
                                            ? t('dashboard.storage.freeing')
                                            : t('dashboard.storage.freeAction')}
                                    </button>
                                ) : (
                                    <span className="text-muted">{t('dashboard.storage.needsExport')}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
                <div className="flex justify-end">
                    <button type="button" onClick={onClose} className={btnSecondary}>
                        {t('dashboard.storage.close')}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ExportQueueDialog({ jobs, onClose }: { jobs: ExportQueueJob[]; onClose: () => void }) {
    const t = useT();
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
            <div className="w-full max-w-md space-y-3 rounded-md border border-line bg-panel p-4 shadow-e2">
                <h2 className="text-sm font-semibold text-ink">{t('dashboard.queue.title')}</h2>
                {jobs.length === 0 ? (
                    <p className="text-xs text-muted">{t('dashboard.queue.empty')}</p>
                ) : (
                    <ul className="max-h-80 space-y-2 overflow-y-auto">
                        {jobs.map((job) => {
                            const view = jobView(job);
                            return (
                                <li
                                    key={job.id}
                                    className="rounded-sm border border-line bg-surface-2 px-3 py-2 text-xs"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="min-w-0 flex-1 truncate font-medium">{job.projectName}</span>
                                        <span className="text-muted">{t(kindLabelKey(job.kind))}</span>
                                    </div>
                                    <div className="mt-1 flex items-center gap-2">
                                        <span className="text-muted">{t(view.stageKey)}</span>
                                        {view.showProgress && (
                                            <span className="font-mono text-[10px] text-muted">
                                                {t('export.progress', { percent: job.progress })}
                                            </span>
                                        )}
                                        <span className="ml-auto font-mono text-[10px] text-muted">
                                            {formatDateTime(job.createdAt, intlLocale())}
                                        </span>
                                        {view.action === 'download' && (
                                            <a href={job.outputUrl} download className={btnSecondary}>
                                                {t('export.download')}
                                            </a>
                                        )}
                                    </div>
                                    {view.showProgress && (
                                        <div
                                            role="progressbar"
                                            aria-valuenow={job.progress}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-label={job.projectName}
                                            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface"
                                        >
                                            <div className="h-full bg-accent" style={{ width: `${job.progress}%` }} />
                                        </div>
                                    )}
                                    {job.status === 'failed' && job.error && (
                                        <p className="mt-1 text-[10px] text-danger">{job.error}</p>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
                <div className="flex justify-end">
                    <button type="button" onClick={onClose} className={btnSecondary}>
                        {t('dashboard.queue.close')}
                    </button>
                </div>
            </div>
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
    const [models, setModels] = useState<InstalledModel[]>([]);
    const [device, setDevice] = useState<DeviceInfo | null>(null);
    const [libraryCount, setLibraryCount] = useState<number | null>(null);
    const [storageUsage, setStorageUsage] = useState<StorageUsage | null>(null);
    const [showFreeSpace, setShowFreeSpace] = useState(false);
    const [freeingId, setFreeingId] = useState<number | null>(null);
    const [freeError, setFreeError] = useState<string | null>(null);
    const [exportQueue, setExportQueue] = useState<ExportQueueJob[]>([]);
    const [showExportQueue, setShowExportQueue] = useState(false);
    const [duplicatingId, setDuplicatingId] = useState<number | null>(null);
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

    useEffect(() => {
        let cancelled = false;
        fetch('/api/models')
            .then((response) => (response.ok ? response.json() : null))
            .then((body: { models?: InstalledModel[]; device?: DeviceInfo | null } | null) => {
                if (cancelled || !body) return;
                setModels((body.models ?? []).filter((model) => model.installed));
                setDevice(body.device ?? null);
            })
            .catch(() => {
                // sidebar/pill stay empty; not critical path for the dashboard
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const refreshStorageUsage = () => {
        loadStorageUsage()
            .then(setStorageUsage)
            .catch(() => {
                // sidebar meter stays empty; not critical path for the dashboard
            });
    };

    useEffect(refreshStorageUsage, [reloadTick]);

    const refreshExportQueue = () => {
        loadExportQueue()
            .then(setExportQueue)
            .catch(() => {
                // queue panel is best-effort; not critical path for the dashboard
            });
    };

    useEffect(refreshExportQueue, [reloadTick]);

    // Poll while the queue panel is open and at least one job is still in flight.
    useEffect(() => {
        if (!showExportQueue || !hasActiveJobs(exportQueue)) return;
        const timer = window.setInterval(refreshExportQueue, 1000);
        return () => window.clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showExportQueue, exportQueue]);

    const freeVideo = async (id: number) => {
        setFreeingId(id);
        setFreeError(null);
        try {
            await freeProjectVideo(id);
            refreshStorageUsage();
        } catch {
            setFreeError(t('dashboard.storage.error'));
        } finally {
            setFreeingId(null);
        }
    };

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
        if (deletedIds.size > 0) refreshStorageUsage();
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

    return (
        <>
            <Head title={t('dashboard.title')} />

            <div className="flex min-h-screen flex-col bg-surface text-ink">
                <header className="flex min-h-12 flex-wrap items-center gap-3 border-b border-subtle bg-panel px-3 py-2">
                    <Link href="/" className="flex items-center gap-2 pr-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-accent">
                            <svg
                                viewBox="0 0 16 16"
                                className="h-3.5 w-3.5"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <rect x="1.5" y="3" width="13" height="10" rx="2" />
                                <path d="M4.5 10h3M9.5 10h2" />
                            </svg>
                        </span>
                        <span className="text-sm font-semibold">SubYourVid</span>
                    </Link>
                    <label className="flex h-7 min-w-[200px] flex-[0_1_360px] items-center gap-2 rounded-sm border border-line bg-surface-2 px-2">
                        <svg
                            viewBox="0 0 16 16"
                            className="h-3.5 w-3.5 flex-none text-muted"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <circle cx="7" cy="7" r="4.5" />
                            <path d="M10.5 10.5L14 14" />
                        </svg>
                        <input
                            ref={searchRef}
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('dashboard.search.placeholder')}
                            aria-label={t('dashboard.search.label')}
                            className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
                        />
                        <kbd className="hidden h-[18px] flex-none items-center rounded-xs border border-strong px-1 font-mono text-[11px] text-muted sm:inline-flex">
                            Ctrl K
                        </kbd>
                    </label>
                    <span className="flex-1" />
                    <DevicePill device={device} />
                    <LanguageSegmented />
                    <SettingsMenu onShowWelcome={() => setShowWelcome(true)} />
                    <button
                        type="button"
                        onClick={() => document.querySelector<HTMLInputElement>('[data-upload-input]')?.click()}
                        className={btnPrimary}
                    >
                        <svg
                            viewBox="0 0 16 16"
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M8 3v10M3 8h10" />
                        </svg>
                        {t('dashboard.newProject')}
                    </button>
                </header>

                <div className="flex flex-1 flex-wrap">
                    <nav
                        aria-label={t('dashboard.nav.projects')}
                        className="flex w-full flex-col gap-0.5 border-b border-subtle bg-panel p-2 sm:w-[220px] sm:border-r sm:border-b-0"
                    >
                        <span className="flex h-7 items-center gap-2 rounded-sm bg-surface-3 px-2 text-sm font-medium">
                            {t('dashboard.nav.projects')}
                            <span className="ml-auto font-mono text-xs text-muted">
                                {libraryCount !== null ? formatNumber(libraryCount, intlLocale()) : ''}
                            </span>
                        </span>
                        <div className="mt-3 px-2 text-xs font-medium text-muted">{t('dashboard.nav.models')}</div>
                        <div className="flex flex-col gap-1 px-2 py-1 text-xs">
                            {models.length === 0 ? (
                                <span className="text-muted">{t('dashboard.nav.modelsEmpty')}</span>
                            ) : (
                                models.map((model) => <span key={model.name}>{model.name}</span>)
                            )}
                        </div>
                        <div className="mt-3 space-y-1 border-t border-subtle px-2 pt-3 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-muted">{t('dashboard.storage.label')}</span>
                                <span className="font-mono">
                                    {storageUsage ? formatBytes(storageUsage.totalBytes, intlLocale()) : 'â€”'}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setFreeError(null);
                                    setShowFreeSpace(true);
                                }}
                                className="text-accent-text hover:underline"
                            >
                                {t('dashboard.storage.freeUp')}
                            </button>
                        </div>
                        <div className="mt-3 space-y-1 border-t border-subtle px-2 pt-3 text-xs">
                            <button
                                type="button"
                                data-queue-open
                                onClick={() => setShowExportQueue(true)}
                                className="flex w-full items-center justify-between text-accent-text hover:underline"
                            >
                                <span>{t('dashboard.queue.open')}</span>
                                {hasActiveJobs(exportQueue) && (
                                    <span className="rounded-full bg-accent-subtle px-1.5 py-0.5 font-mono text-[10px] text-accent-text">
                                        {exportQueue.filter((job) => !jobView(job).terminal).length}
                                    </span>
                                )}
                            </button>
                        </div>
                    </nav>

                    <main className="min-w-0 flex-[999_1_560px] space-y-4 p-6">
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
                                {visibleProjects.map((project) => (
                                    <Link
                                        key={project.id}
                                        href={`/editor?project=${project.id}`}
                                        onClick={(event) => {
                                            if (!selectMode) return;
                                            event.preventDefault();
                                            toggleSelected(project.id);
                                        }}
                                        className={`group relative flex flex-col overflow-hidden rounded-md border bg-panel hover:border-strong ${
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
                                        {!selectMode && (
                                            <button
                                                type="button"
                                                data-duplicate-project={project.id}
                                                disabled={duplicatingId === project.id}
                                                onClick={(event) => {
                                                    event.preventDefault();
                                                    event.stopPropagation();
                                                    void duplicateOne(project);
                                                }}
                                                className="absolute top-2 right-2 z-10 rounded-xs bg-panel/90 px-1.5 py-0.5 text-[10px] font-medium text-ink opacity-0 transition-opacity hover:bg-surface-3 group-hover:opacity-100"
                                            >
                                                {duplicatingId === project.id
                                                    ? t('dashboard.duplicate.busy')
                                                    : t('dashboard.duplicate.action')}
                                            </button>
                                        )}
                                        <ProjectThumbnail project={project} />
                                        <div className="space-y-1 p-3">
                                            <div className="flex min-w-0 items-center gap-1.5">
                                                <h2 className="min-w-0 truncate text-sm font-semibold group-hover:text-accent-text">
                                                    {project.name}
                                                </h2>
                                                <StatusBadge status={project.status} />
                                            </div>
                                            <ProjectMeta project={project} />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        {loadState === 'ready' && projects.length > 0 && view === 'list' && (
                            <div className="divide-y divide-subtle rounded-md border border-line">
                                {visibleProjects.map((project) => (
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
                                            </div>
                                            <ProjectMeta project={project} />
                                        </div>
                                        {!selectMode && (
                                            <button
                                                type="button"
                                                data-duplicate-project={project.id}
                                                disabled={duplicatingId === project.id}
                                                onClick={(event) => {
                                                    event.preventDefault();
                                                    event.stopPropagation();
                                                    void duplicateOne(project);
                                                }}
                                                className="ml-auto shrink-0 rounded-xs px-1.5 py-0.5 text-[10px] font-medium text-ink opacity-0 transition-opacity hover:bg-surface-3 group-hover:opacity-100"
                                            >
                                                {duplicatingId === project.id
                                                    ? t('dashboard.duplicate.busy')
                                                    : t('dashboard.duplicate.action')}
                                            </button>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>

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

            {showFreeSpace && storageUsage && (
                <FreeSpaceDialog
                    usage={storageUsage}
                    freeingId={freeingId}
                    error={freeError}
                    onFree={freeVideo}
                    onClose={() => setShowFreeSpace(false)}
                />
            )}
            {showExportQueue && <ExportQueueDialog jobs={exportQueue} onClose={() => setShowExportQueue(false)} />}
        </>
    );
}
