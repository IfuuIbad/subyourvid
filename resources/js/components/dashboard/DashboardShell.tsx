import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';

import { ThemeToggle } from '../ThemeToggle';
import { intlLocale, setLocale, useLocale, useT } from '../../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import { hasActiveJobs, jobView, kindLabelKey } from '../../lib/export';
import { loadExportQueue, type ExportQueueJob } from '../../lib/exportJobsApi';
import { formatBytes, formatDateTime, formatNumber } from '../../lib/format';
import { freeProjectVideo, loadStorageUsage, type StorageUsage } from '../../lib/storageApi';
import { uploadProjectVideo } from '../../lib/upload';

export type DashboardNavKey = 'projects' | 'templates' | 'speakers' | 'models';

interface InstalledModel {
    name: string;
    installed: boolean;
}

interface DeviceInfo {
    name: string;
    backend: 'vulkan' | 'cpu';
}

/** Settings menu: everything besides the theme toggle, which is its own
 * direct header control (docs/qa/fidelity-proof/parity-table.md). Currently
 * just re-triggering the welcome splash; the natural home for more settings. */
function SettingsMenu({ onShowWelcome }: { onShowWelcome?: () => void }) {
    const t = useT();
    const [open, setOpen] = useState(false);

    if (!onShowWelcome) return null;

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
                    <button
                        type="button"
                        role="menuitem"
                        data-welcome-show
                        onClick={() => {
                            setOpen(false);
                            onShowWelcome();
                        }}
                        className="block w-full rounded-sm px-2 py-1 text-left text-sm text-ink hover:bg-surface-3"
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
        <span className="inline-flex h-6 items-center gap-1.5 rounded-sm border border-line px-2 text-xs text-secondary">
            <span className={`h-1.5 w-1.5 rounded-full ${device.backend === 'vulkan' ? 'bg-success' : 'bg-muted'}`} />
            {device.backend === 'vulkan'
                ? t('dashboard.device.gpu', { name: device.name })
                : t('dashboard.device.cpu', { name: device.name })}
        </span>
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
                <h2 className="text-md font-semibold text-ink">{t('dashboard.storage.title')}</h2>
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
                <h2 className="text-md font-semibold text-ink">{t('dashboard.queue.title')}</h2>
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
                                            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-4"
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

function NavLink({
    href,
    active,
    icon,
    label,
    count,
}: {
    href: string;
    active: boolean;
    icon: React.ReactNode;
    label: string;
    count?: string | null;
}) {
    return (
        <Link
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex h-7 items-center gap-2 rounded-sm px-2 text-sm font-medium no-underline ${
                active ? 'bg-surface-3 text-ink' : 'text-secondary hover:bg-surface-3'
            }`}
        >
            <span className={active ? 'text-accent-text' : ''}>{icon}</span>
            {label}
            {count != null && <span className="ml-auto font-mono text-xs text-muted">{count}</span>}
        </Link>
    );
}

/**
 * Shared dashboard chrome (header + sidebar nav), ported 1:1 from the
 * artifact's Dashboard mockup — every page under /dashboard, /templates,
 * /speakers and /models mounts this so the chrome stays pixel-identical.
 */
export function DashboardShell({
    active,
    search,
    onSearchChange,
    searchRef,
    projectCount,
    onShowWelcome,
    refreshSignal = 0,
    children,
}: {
    active: DashboardNavKey;
    search: string;
    onSearchChange: (value: string) => void;
    searchRef?: React.RefObject<HTMLInputElement | null>;
    projectCount: number | null;
    onShowWelcome?: () => void;
    refreshSignal?: number;
    children: React.ReactNode;
}) {
    const t = useT();
    const [models, setModels] = useState<InstalledModel[]>([]);
    const [device, setDevice] = useState<DeviceInfo | null>(null);
    const [storageUsage, setStorageUsage] = useState<StorageUsage | null>(null);
    const [showFreeSpace, setShowFreeSpace] = useState(false);
    const [freeingId, setFreeingId] = useState<number | null>(null);
    const [freeError, setFreeError] = useState<string | null>(null);
    const [exportQueue, setExportQueue] = useState<ExportQueueJob[]>([]);
    const [showExportQueue, setShowExportQueue] = useState(false);
    const [uploadPercent, setUploadPercent] = useState<number | null>(null);
    const [uploadFailed, setUploadFailed] = useState(false);
    const fallbackInputRef = useRef<HTMLInputElement>(null);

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

    useEffect(refreshStorageUsage, [refreshSignal]);

    const refreshExportQueue = () => {
        loadExportQueue()
            .then(setExportQueue)
            .catch(() => {
                // queue panel is best-effort; not critical path for the dashboard
            });
    };

    useEffect(refreshExportQueue, [refreshSignal]);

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

    const startGlobalUpload = () => {
        const existing = document.querySelector<HTMLInputElement>('[data-upload-input]');
        (existing ?? fallbackInputRef.current)?.click();
    };

    return (
        <div className="flex min-h-screen flex-col bg-surface text-ink">
            <header className="flex min-h-12 flex-wrap items-center gap-3 border-b border-subtle bg-panel px-3 py-2">
                <Link href="/dashboard" className="flex items-center gap-2 pr-2">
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
                        onChange={(event) => onSearchChange(event.target.value)}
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
                <ThemeToggle />
                <SettingsMenu onShowWelcome={onShowWelcome} />
                <input
                    ref={fallbackInputRef}
                    type="file"
                    accept="video/*"
                    data-upload-input-shell
                    className="sr-only"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (!file) return;
                        setUploadFailed(false);
                        uploadProjectVideo(file, {
                            onProgress: setUploadPercent,
                            onFail: () => {
                                setUploadPercent(null);
                                setUploadFailed(true);
                            },
                        });
                    }}
                />
                <button
                    type="button"
                    onClick={startGlobalUpload}
                    disabled={uploadPercent !== null}
                    className={btnPrimary}
                >
                    {uploadPercent === null ? (
                        <>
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
                        </>
                    ) : (
                        t('dashboard.uploading', { percent: uploadPercent })
                    )}
                </button>
            </header>
            {uploadFailed && (
                <p className="border-b border-subtle bg-panel px-3 py-1.5 text-xs text-danger">
                    {t('dashboard.uploadError')}
                </p>
            )}

            <div className="flex flex-1 flex-wrap">
                <nav
                    aria-label={t('dashboard.nav.projects')}
                    className="flex w-full flex-col gap-0.5 border-b border-subtle bg-panel p-2 sm:w-[220px] sm:border-r sm:border-b-0"
                >
                    <NavLink
                        href="/dashboard"
                        active={active === 'projects'}
                        label={t('dashboard.nav.projects')}
                        count={projectCount !== null ? formatNumber(projectCount, intlLocale()) : null}
                        icon={
                            <svg
                                viewBox="0 0 16 16"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M2 4.5a1 1 0 0 1 1-1h3.2l1.3 1.5H13a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />
                            </svg>
                        }
                    />
                    <NavLink
                        href="/templates"
                        active={active === 'templates'}
                        label={t('dashboard.nav.templates')}
                        icon={
                            <svg
                                viewBox="0 0 16 16"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
                                <path d="M2 6h12M6 6v7.5" />
                            </svg>
                        }
                    />
                    <NavLink
                        href="/speakers"
                        active={active === 'speakers'}
                        label={t('dashboard.nav.speakers')}
                        icon={
                            <svg
                                viewBox="0 0 16 16"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <circle cx="6" cy="5.5" r="2.5" />
                                <path d="M1.8 13.5c.5-2.3 2.2-3.5 4.2-3.5s3.7 1.2 4.2 3.5M10.5 3.3a2.5 2.5 0 0 1 0 4.4M12 10.2c1.1.5 1.9 1.6 2.2 3.3" />
                            </svg>
                        }
                    />
                    <NavLink
                        href="/models"
                        active={active === 'models'}
                        label={t('dashboard.nav.modelsPage')}
                        icon={
                            <svg
                                viewBox="0 0 16 16"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <rect x="4" y="4" width="8" height="8" rx="1.5" />
                                <path d="M6.5 1.5v2.5M9.5 1.5v2.5M6.5 12v2.5M9.5 12v2.5M1.5 6.5H4M1.5 9.5H4M12 6.5h2.5M12 9.5h2.5" />
                            </svg>
                        }
                    />

                    <div className="mt-3 px-2 text-xs font-medium text-muted">{t('dashboard.nav.models')}</div>
                    <div className="flex flex-col gap-1 px-2 py-1 text-xs">
                        {models.length === 0 ? (
                            <span className="text-muted">{t('dashboard.nav.modelsEmpty')}</span>
                        ) : (
                            models.map((model) => <span key={model.name}>{model.name}</span>)
                        )}
                    </div>
                    <div className="flex-1" />
                    <div className="m-2 space-y-2 rounded-sm border border-subtle p-2.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-secondary">{t('dashboard.storage.label')}</span>
                            <span className="font-mono text-muted">
                                {storageUsage ? formatBytes(storageUsage.totalBytes, intlLocale()) : '—'}
                            </span>
                        </div>
                        <div className="h-1 rounded-full bg-surface-4" />
                        <p className="text-xs text-muted">{t('dashboard.storage.offline')}</p>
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
                    <div className="mx-2 mb-2 border-t border-subtle pt-2">
                        <button
                            type="button"
                            data-queue-open
                            onClick={() => setShowExportQueue(true)}
                            className="flex w-full items-center justify-between text-xs text-accent-text hover:underline"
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

                <main className="min-w-0 flex-[999_1_560px] space-y-4 p-6">{children}</main>
            </div>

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
        </div>
    );
}
