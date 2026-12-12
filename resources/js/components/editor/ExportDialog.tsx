// Export dialog: subtitle files (SRT/VTT/ASS) or burned-in video (Shorts / Landscape),
// with live per-job progress and the project's video export history.

import { useEffect, useRef, useState } from 'react';

import { useT, type MessageKey } from '../../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import { failureKey } from '../../lib/errors';
import {
    LAYOUTS,
    buildVideoExportBody,
    defaultLayoutsFor,
    hasActiveJobs,
    isVideoKind,
    jobView,
    kindLabelKey,
    subtitleDownloadUrl,
    type ExportJob,
    type SubtitleFormat,
    type VideoKind,
} from '../../lib/export';

const POLL_MS = 1000;

const SUBTITLE_FORMATS: SubtitleFormat[] = ['srt', 'vtt', 'ass'];

interface ExportDialogProps {
    projectId: number;
    sourceWidth: number;
    sourceHeight: number;
    onClose: () => void;
}

interface JobListProps {
    jobs: readonly ExportJob[];
    onRetry: (job: ExportJob) => void;
}

/** One row per queued export: stage text, progress bar, download / retry action. */
export function JobList({ jobs, onRetry }: JobListProps) {
    const t = useT();
    return (
        <ul className="mt-2 space-y-2">
            {jobs.map((job) => {
                const view = jobView(job);
                return (
                    <li key={job.id} className="rounded-sm border border-line px-3 py-2">
                        <div className="flex items-center gap-2">
                            <span className="text-xs">{t(kindLabelKey(job.kind))}</span>
                            <span className="text-xs text-muted">{t(view.stageKey)}</span>
                            {view.showProgress && (
                                <span className="ml-auto font-mono text-[10px] text-muted">
                                    {t('export.progress', { percent: job.progress })}
                                </span>
                            )}
                            {view.action === 'download' && (
                                <a href={job.outputUrl} download className={`ml-auto ${btnSecondary}`}>
                                    {t('export.download')}
                                </a>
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

export function ExportDialog({ projectId, sourceWidth, sourceHeight, onClose }: ExportDialogProps) {
    const t = useT();
    const [tab, setTab] = useState<'subtitles' | 'video'>('subtitles');
    const [selected, setSelected] = useState<VideoKind[]>(() => defaultLayoutsFor(sourceWidth, sourceHeight));
    const [jobs, setJobs] = useState<ExportJob[]>([]);
    const [startFailStatus, setStartFailStatus] = useState<number | null | undefined>(undefined);
    const inFlightRef = useRef(false);
    const jobsRef = useRef(jobs);
    jobsRef.current = jobs;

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

    const toggleLayout = (kind: VideoKind) =>
        setSelected((current) =>
            current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind],
        );

    const start = async (kinds: VideoKind[]) => {
        const body = buildVideoExportBody(kinds);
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('export.title')}
                className="flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('export.title')}</h2>
                    <button type="button" onClick={onClose} className={btnGhost}>
                        {t('cheatsheet.close')}
                    </button>
                </div>

                <div className="mt-3 flex gap-1 border-b border-line">
                    {(['subtitles', 'video'] as const).map((item) => (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={tab === item}
                            onClick={() => setTab(item)}
                            className={`-mb-px border-b-2 px-2 py-1 text-xs ${
                                tab === item ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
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
                    <div className="mt-2 grid grid-cols-2 gap-2">
                        {LAYOUTS.map((layout) => (
                            <label
                                key={layout.kind}
                                className={`flex cursor-pointer items-start gap-2 rounded-sm border p-3 ${
                                    selected.includes(layout.kind) ? 'border-accent' : 'border-line hover:border-accent'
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
                        <JobList jobs={jobs} onRetry={handleRetry} />
                    )}
                </div>
            </div>
        </div>
    );
}
