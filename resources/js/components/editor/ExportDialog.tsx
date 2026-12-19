// Export dialog: subtitle files (SRT/VTT/ASS) or burned-in video (Shorts / Landscape),
// with live per-job progress and the project's video export history.

import { useEffect, useRef, useState } from 'react';

import { useT, type MessageKey } from '../../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import { failureKey } from '../../lib/errors';
import {
    DEFAULT_EXPORT_OPTIONS,
    LAYOUTS,
    buildExportOptionsBody,
    buildVideoExportBody,
    defaultLayoutsFor,
    estimateExport,
    hasActiveJobs,
    isVideoKind,
    jobView,
    kindLabelKey,
    openFolderUrl,
    qualityLabelKey,
    subtitleDownloadUrl,
    type Encoder,
    type ExportJob,
    type ExportOptions,
    type ExportSettings,
    type SubtitleFormat,
    type VideoKind,
} from '../../lib/export';
import { formatTimeShort } from '../../lib/format';
import { formatMegabytes } from '../../lib/transcribe';

const POLL_MS = 1000;

const SUBTITLE_FORMATS: SubtitleFormat[] = ['srt', 'vtt', 'ass'];
const RESOLUTION_HEIGHTS = [480, 720, 1080, 1440, 2160];
const FRAME_RATES = [24, 25, 30, 50, 60];
const ENCODERS: Encoder[] = ['libx264', 'h264_nvenc'];
const selectClass = 'rounded-sm border border-strong bg-panel px-2 py-1 text-xs';

interface ExportDialogProps {
    projectId: number;
    sourceWidth: number;
    sourceHeight: number;
    durationSeconds: number;
    sourceFps: number;
    onClose: () => void;
}

interface JobListProps {
    jobs: readonly ExportJob[];
    onRetry: (job: ExportJob) => void;
    onOpenFolder: (job: ExportJob) => void;
    openFolderFallback: { jobId: number; path: string } | null;
}

/** One row per queued export: stage text, progress bar, open-folder / download / retry action. */
export function JobList({ jobs, onRetry, onOpenFolder, openFolderFallback }: JobListProps) {
    const t = useT();
    return (
        <ul className="mt-2 space-y-2">
            {jobs.map((job) => {
                const view = jobView(job);
                return (
                    <li key={job.id} className="rounded-sm border border-line bg-surface-2 px-3 py-2">
                        <div className="flex items-center gap-2">
                            <span className="text-xs">{t(kindLabelKey(job.kind))}</span>
                            <span className="text-xs text-muted">{t(view.stageKey)}</span>
                            {view.showProgress && (
                                <span className="ml-auto font-mono text-[10px] text-muted">
                                    {t('export.progress', { percent: job.progress })}
                                </span>
                            )}
                            {view.action === 'download' && (
                                <div className="ml-auto flex items-center gap-1.5">
                                    <button type="button" onClick={() => onOpenFolder(job)} className={btnPrimary}>
                                        {t('export.openFolder')}
                                    </button>
                                    <a href={job.outputUrl} download className={btnSecondary}>
                                        {t('export.download')}
                                    </a>
                                </div>
                            )}
                            {view.action === 'retry' && (
                                <button
                                    type="button"
                                    onClick={() => onRetry(job)}
                                    className={`ml-auto ${btnSecondary}`}
                                >
                                    {t('export.retry')}
                                </button>
                            )}
                        </div>
                        {openFolderFallback?.jobId === job.id && (
                            <p className="mt-1 font-mono text-[10px] text-muted">
                                {t('export.openFolder.fallback', {
                                    path: openFolderFallback.path,
                                })}
                            </p>
                        )}
                        {view.showProgress && (
                            <div
                                role="progressbar"
                                aria-valuenow={job.progress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={t(kindLabelKey(job.kind))}
                                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface"
                            >
                                <div className="h-full bg-accent" style={{ width: `${job.progress}%` }} />
                            </div>
                        )}
                        {job.status === 'failed' && (
                            <>
                                <p className="mt-1 text-xs text-muted">{t('error.exportFailed')}</p>
                                {job.error && (
                                    <p className="mt-0.5 font-mono text-[10px] text-muted">
                                        {t('error.detail')}: {job.error}
                                    </p>
                                )}
                            </>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

function LayoutIcon({ kind }: { kind: VideoKind }) {
    if (kind === 'mp4_square') {
        return (
            <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden>
                <rect x="1" y="1" width="34" height="34" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M13.5 13 L22.5 18 L13.5 23 Z" fill="currentColor" />
            </svg>
        );
    }
    const portrait = kind === 'mp4_shorts';
    return (
        <svg
            viewBox={portrait ? '0 0 27 48' : '0 0 48 27'}
            className={portrait ? 'h-10 w-[22px]' : 'h-[22px] w-10'}
            aria-hidden
        >
            <rect
                x="1"
                y="1"
                width={portrait ? 25 : 46}
                height={portrait ? 46 : 25}
                rx="3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
            />
            <path d={portrait ? 'M10 18 L18 24 L10 30 Z' : 'M19 8 L30 13.5 L19 19 Z'} fill="currentColor" />
        </svg>
    );
}

export function ExportDialog({
    projectId,
    sourceWidth,
    sourceHeight,
    durationSeconds,
    sourceFps,
    onClose,
}: ExportDialogProps) {
    const t = useT();
    const [tab, setTab] = useState<'subtitles' | 'video'>('subtitles');
    const [selected, setSelected] = useState<VideoKind[]>(() => defaultLayoutsFor(sourceWidth, sourceHeight));
    const [options, setOptions] = useState<ExportOptions>(DEFAULT_EXPORT_OPTIONS);
    const [jobs, setJobs] = useState<ExportJob[]>([]);
    const [startFailStatus, setStartFailStatus] = useState<number | null | undefined>(undefined);
    const [settings, setSettings] = useState<ExportSettings | null>(null);
    const [folderDraft, setFolderDraft] = useState('');
    const [savingFolder, setSavingFolder] = useState(false);
    const [folderError, setFolderError] = useState<string | null>(null);
    const [openFallback, setOpenFallback] = useState<{
        jobId: number;
        path: string;
    } | null>(null);
    const inFlightRef = useRef(false);
    const jobsRef = useRef(jobs);
    jobsRef.current = jobs;

    // The export folder setting: best-effort, the dialog still works with the
    // baked-in default if this fails to load.
    useEffect(() => {
        let cancelled = false;
        fetch('/api/export-settings')
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
            .then((body: ExportSettings) => {
                if (cancelled) return;
                setSettings(body);
                setFolderDraft(body.isDefault ? '' : body.path);
            })
            .catch(() => {
                /* settings are best-effort; the baked-in default still applies server-side */
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // History for this project, newest first; also seeds the rows we poll below.
    useEffect(() => {
        let cancelled = false;
        fetch(`/api/projects/${projectId}/export-jobs`)
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
            .then((body: { jobs: ExportJob[] }) => {
                if (!cancelled) setJobs(body.jobs.filter((job) => isVideoKind(job.kind)));
            })
            .catch(() => {
                /* history is best-effort; the queue still works without it */
            });
        return () => {
            cancelled = true;
        };
    }, [projectId]);

    // Poll every unfinished job until all reach a terminal state. `polling` in the
    // deps (not `jobs`) keeps the interval from re-arming on every poll update.
    const polling = hasActiveJobs(jobs);
    useEffect(() => {
        if (!polling) return;
        let cancelled = false;
        const tick = async () => {
            if (inFlightRef.current) return;
            inFlightRef.current = true;
            try {
                const active = jobsRef.current.filter((job) => !jobView(job).terminal);
                const updated = await Promise.all(
                    active.map((job) =>
                        fetch(`/api/projects/${projectId}/export-jobs/${job.id}`).then((response) =>
                            response.ok ? (response.json() as Promise<ExportJob>) : job,
                        ),
                    ),
                );
                if (cancelled) return;
                const byId = new Map(updated.map((job) => [job.id, job]));
                setJobs((current) => current.map((job) => byId.get(job.id) ?? job));
            } catch {
                // transient poll failure: keep the last known state and try again next tick
            } finally {
                inFlightRef.current = false;
            }
        };
        void tick();
        const timer = window.setInterval(tick, POLL_MS);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, [polling, projectId]);

    const estimate = selected.length > 0 ? estimateExport(selected, options, sourceFps, durationSeconds) : null;

    const toggleLayout = (kind: VideoKind) =>
        setSelected((current) =>
            current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind],
        );

    const start = async (kinds: VideoKind[]) => {
        const body = {
            ...buildVideoExportBody(kinds),
            ...buildExportOptionsBody(options),
        };
        if (body.kinds.length === 0) return;
        setStartFailStatus(undefined);
        try {
            const response = await fetch(`/api/projects/${projectId}/export-jobs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (!response.ok) {
                setStartFailStatus(response.status);
                return;
            }
            const created: { jobs: ExportJob[] } = await response.json();
            setJobs((current) => [...created.jobs, ...current]);
        } catch {
            setStartFailStatus(null);
        }
    };

    const handleRetry = (job: ExportJob) => {
        if (isVideoKind(job.kind)) void start([job.kind]);
    };

    const saveFolder = async () => {
        setSavingFolder(true);
        setFolderError(null);
        try {
            const response = await fetch('/api/export-settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: folderDraft.trim() }),
            });
            if (!response.ok) {
                setFolderError(response.status === 422 ? t('export.folder.invalid') : t(failureKey(response.status)));
                return;
            }
            const body: ExportSettings = await response.json();
            setSettings(body);
            setFolderDraft(body.isDefault ? '' : body.path);
        } catch {
            setFolderError(t('error.network'));
        } finally {
            setSavingFolder(false);
        }
    };

    const handleOpenFolder = async (job: ExportJob) => {
        setOpenFallback(null);
        try {
            const response = await fetch(openFolderUrl(projectId, job.id), {
                method: 'POST',
            });
            if (!response.ok) return;
            const body: { opened: boolean; path: string } = await response.json();
            if (!body.opened) setOpenFallback({ jobId: job.id, path: body.path });
        } catch {
            /* best-effort: the download link next to it still works */
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('export.title')}
                className="flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold">{t('export.title')}</h2>
                    <button type="button" onClick={onClose} className={btnGhost}>
                        {t('cheatsheet.close')}
                    </button>
                </div>

                <div className="mt-3 flex gap-1 border-b border-subtle">
                    {(['subtitles', 'video'] as const).map((item) => (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={tab === item}
                            onClick={() => setTab(item)}
                            className={`-mb-px border-b-2 px-2 py-1 text-xs ${
                                tab === item
                                    ? 'border-accent text-accent-text'
                                    : 'border-transparent text-muted hover:text-ink'
                            }`}
                        >
                            {t(item === 'subtitles' ? 'export.tab.subtitles' : 'export.tab.video')}
                        </button>
                    ))}
                </div>

                {/* Both panels stay in the DOM (hidden toggles visibility) so state
                    changes never remount the panel and static renders stay testable. */}
                <div role="tabpanel" hidden={tab !== 'subtitles'}>
                    <p className="mt-3 text-xs text-muted">{t('export.subtitles.hint')}</p>
                    <div className="mt-2 flex gap-2">
                        {SUBTITLE_FORMATS.map((format) => (
                            <div key={format} className="flex flex-col items-start gap-1">
                                <a href={subtitleDownloadUrl(projectId, format)} download className={btnSecondary}>
                                    {t('export.downloadFormat', { format: format.toUpperCase() })}
                                </a>
                                <span className="text-[10px] text-muted">
                                    {t(`export.format.${format}.hint` as MessageKey)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div role="tabpanel" hidden={tab !== 'video'}>
                    <p className="mt-3 text-xs text-muted">{t('export.video.hint')}</p>

                    <div className="mt-2 rounded-sm border border-line bg-surface-2 p-3">
                        <label htmlFor="export-folder" className="block text-xs font-medium">
                            {t('export.folder.label')}
                        </label>
                        <p className="mt-1 text-[10px] text-muted">
                            {t('export.folder.explain', { path: settings?.path ?? '…' })}
                        </p>
                        <div className="mt-2 flex gap-2">
                            <input
                                id="export-folder"
                                type="text"
                                value={folderDraft}
                                onChange={(event) => setFolderDraft(event.target.value)}
                                placeholder={
                                    settings
                                        ? t('export.folder.defaultHint', {
                                              path: settings.defaultPath,
                                          })
                                        : ''
                                }
                                className="min-w-0 grow rounded-sm border border-strong bg-panel px-2 py-1 text-xs"
                            />
                            <button
                                type="button"
                                onClick={() => void saveFolder()}
                                disabled={savingFolder}
                                className={btnSecondary}
                            >
                                {t('export.folder.save')}
                            </button>
                        </div>
                        {folderError && <p className="mt-1 text-xs font-medium text-red-500">{folderError}</p>}
                    </div>

                    <div className="mt-2 grid grid-cols-3 gap-2">
                        {LAYOUTS.map((layout) => (
                            <label
                                key={layout.kind}
                                className={`flex cursor-pointer items-start gap-2 rounded-sm border p-3 ${
                                    selected.includes(layout.kind)
                                        ? 'border-accent-border bg-accent-subtle'
                                        : 'border-line bg-surface-2 hover:border-accent-border'
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={selected.includes(layout.kind)}
                                    onChange={() => toggleLayout(layout.kind)}
                                    className="mt-1"
                                    aria-label={t(layout.labelKey)}
                                />
                                <span className="flex flex-col items-center gap-1 text-muted">
                                    <LayoutIcon kind={layout.kind} />
                                    <span className="font-mono text-[9px] whitespace-nowrap">
                                        {`${layout.width}×${layout.height}`}
                                    </span>
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-xs font-medium">{t(layout.labelKey)}</span>
                                    <span className="mt-0.5 block text-[10px] text-muted">{t(layout.descKey)}</span>
                                </span>
                            </label>
                        ))}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                        <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-medium text-muted">{t('export.resolution.label')}</span>
                            <select
                                value={options.resolutionHeight ?? ''}
                                onChange={(event) =>
                                    setOptions((current) => ({
                                        ...current,
                                        resolutionHeight: event.target.value === '' ? null : Number(event.target.value),
                                    }))
                                }
                                className={selectClass}
                            >
                                <option value="">{t('export.resolution.source')}</option>
                                {RESOLUTION_HEIGHTS.map((height) => (
                                    <option key={height} value={height}>
                                        {height}p
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-medium text-muted">{t('export.fps.label')}</span>
                            <select
                                value={options.fps ?? ''}
                                onChange={(event) =>
                                    setOptions((current) => ({
                                        ...current,
                                        fps: event.target.value === '' ? null : Number(event.target.value),
                                    }))
                                }
                                className={selectClass}
                            >
                                <option value="">{t('export.fps.source')}</option>
                                {FRAME_RATES.map((fps) => (
                                    <option key={fps} value={fps}>
                                        {fps}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-medium text-muted">{t('export.encoder.label')}</span>
                            <select
                                value={options.encoder}
                                onChange={(event) =>
                                    setOptions((current) => ({
                                        ...current,
                                        encoder: event.target.value as Encoder,
                                    }))
                                }
                                className={selectClass}
                            >
                                {ENCODERS.map((encoder) => (
                                    <option key={encoder} value={encoder}>
                                        {t(`export.encoder.${encoder}`)}
                                        {encoder === 'h264_nvenc' && settings?.gpuAvailable
                                            ? ` (${t('export.encoder.gpuBadge')})`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className="mt-3 flex flex-col gap-1">
                        <span className="flex items-center justify-between text-[10px] font-medium text-muted">
                            <span>{t('export.quality.label')}</span>
                            <span>
                                {t(qualityLabelKey(options.crf))} · {t('export.quality.value', { crf: options.crf })}
                            </span>
                        </span>
                        <input
                            type="range"
                            className="accent-accent"
                            min={0}
                            max={51}
                            value={options.crf}
                            onChange={(event) =>
                                setOptions((current) => ({
                                    ...current,
                                    crf: Number(event.target.value),
                                }))
                            }
                            aria-label={t('export.quality.label')}
                        />
                    </label>

                    <div className="mt-3 space-y-2">
                        {(
                            [
                                ['burnSubtitles', 'export.toggle.burnSubtitles'],
                                ['burnAvatars', 'export.toggle.burnAvatars'],
                                ['separateSrt', 'export.toggle.separateSrt'],
                            ] as const
                        ).map(([key, labelKey]) => (
                            <label key={key} className="flex items-center justify-between gap-2 text-xs">
                                <span>{t(labelKey)}</span>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    className="accent-accent"
                                    aria-checked={options[key]}
                                    checked={options[key]}
                                    onChange={() =>
                                        setOptions((current) => ({
                                            ...current,
                                            [key]: !current[key],
                                        }))
                                    }
                                />
                            </label>
                        ))}
                    </div>

                    {estimate && (
                        <p className="mt-2 text-[10px] text-muted">
                            {t('export.estimate', {
                                size: formatMegabytes(estimate.bytes),
                                time: formatTimeShort(estimate.seconds),
                                withGpu: t(
                                    options.encoder === 'h264_nvenc'
                                        ? 'export.estimate.withGpu'
                                        : 'export.estimate.withCpu',
                                ),
                            })}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={() => void start(selected)}
                        disabled={selected.length === 0}
                        className={`mt-3 ${btnPrimary}`}
                    >
                        {t('export.start')}
                    </button>
                    {selected.length === 0 && <p className="mt-1 text-xs text-muted">{t('export.selectLayout')}</p>}
                    {startFailStatus !== undefined && (
                        <div className="mt-1 space-y-1">
                            <p className="text-xs font-medium text-red-500">{t('export.startError')}</p>
                            <p className="text-xs text-muted">{t(failureKey(startFailStatus))}</p>
                        </div>
                    )}

                    <h3 className="mt-4 text-xs font-medium">{t('export.jobs.title')}</h3>
                    {jobs.length === 0 ? (
                        <p className="mt-2 text-xs text-muted">{t('export.jobs.empty')}</p>
                    ) : (
                        <JobList
                            jobs={jobs}
                            onRetry={handleRetry}
                            onOpenFolder={(job) => void handleOpenFolder(job)}
                            openFolderFallback={openFallback}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
