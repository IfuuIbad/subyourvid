// Auto-subtitle flow: pick a whisper model (downloading it in-app when
// missing), run the transcription job with live progress, review the generated
// cues, then accept them into the timeline.

import { useEffect, useRef, useState } from 'react';

import { useT } from '../../i18n';
import { btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import { timecode } from '../../../../lib/time';
import type { SubtitleDoc } from '../../../../lib/subtitle';
import type { DetectionMode, DiarizeStatus } from '../../../../lib/diarization';
import {
    DEVICE_CHOICES,
    LANGUAGE_CHOICES,
    WHISPER_CHOICES,
    shouldAutoChain,
    audioDurationLabel,
    buildAcceptDoc,
    canRetryDownload,
    clampThreshold,
    defaultNoise,
    detectingDone,
    downloadCommand,
    downloadPhase,
    downloadPercent,
    formatDuration,
    formatMegabytes,
    formatSpeed,
    isCustomNoise,
    isFrozen,
    isStuck,
    languageLabelKey,
    openPhase,
    phaseLabelKey,
    phaseOf,
    progressDisplay,
    reviewRows,
    shouldAutoTranscribe,
    startEnabled,
    startBody,
    type DeviceChoice,
    type DeviceInfo,
    type LanguageChoice,
    type ModelStatus,
    type NoiseSettings,
    type Phase,
    type ProgressSample,
    type ReviewRow,
    type TranscribeStatus,
    type WhisperChoice,
} from '../../lib/transcribe';
import { loadSubtitleDoc, saveSubtitleDoc } from '../../lib/subtitleApi';
import { useInterval } from '../../lib/useInterval';

const POLL_MS = 1000;
// Survives a reload mid-download so the auto-continue intent is not lost.
const DOWNLOAD_INTENT_KEY = 'subyourvid.downloadIntent';

interface TranscribeDialogProps {
    projectId: number;
    onClose: () => void;
    /** The reviewed document is already PUT; this just lands it in the editor.
     * `chainDiarize` (mode Otomatis x completed run) tells EditorPage to fire
     * the chained auto speaker detection. */
    onAccept: (doc: SubtitleDoc, chainDiarize: boolean) => void;
    /** Otomatis: accepting the transcript chains into auto speaker detection
     * (src/jobs/diarize.rs via EditorPage) before the dialog closes itself. */
    speakerMode: DetectionMode;
    diarizeStatus: DiarizeStatus | null;
}

export function TranscribeDialog({ projectId, onClose, onAccept, speakerMode, diarizeStatus }: TranscribeDialogProps) {
    const t = useT();
    const [model, setModel] = useState<WhisperChoice>('large-v3');
    const [language, setLanguage] = useState<LanguageChoice>('auto');
    const [noise, setNoise] = useState<NoiseSettings>(defaultNoise);
    const [keywords, setKeywords] = useState('');
    const [device, setDevice] = useState<DeviceChoice>('gpu');
    const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
    const [phase, setPhase] = useState<Phase>('pick');
    const [status, setStatus] = useState<TranscribeStatus | null>(null);
    const [loaded, setLoaded] = useState<SubtitleDoc | null>(null);
    const [rows, setRows] = useState<ReviewRow[]>([]);
    const [acceptError, setAcceptError] = useState(false);
    const [checked, setChecked] = useState(false);
    const [samples, setSamples] = useState<ProgressSample[]>([]);
    const [stuck, setStuck] = useState(false);
    const [models, setModels] = useState<ModelStatus[]>([]);
    // The model whose download carries the "start transcription after" intent.
    const [pendingModel, setPendingModel] = useState<string | null>(() =>
        typeof window === 'undefined' ? null : window.sessionStorage.getItem(DOWNLOAD_INTENT_KEY),
    );
    const lastProgressRef = useRef({ progress: -1, at: Date.now() });
    const inFlightRef = useRef(false);

    const start = async (overrideModel?: string) => {
        setPhase('starting');
        setStatus(null);
        setSamples([]);
        setStuck(false);
        lastProgressRef.current = { progress: -1, at: Date.now() };
        try {
            const response = await fetch(`/api/projects/${projectId}/transcribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(startBody(overrideModel ?? model, language, noise, device, keywords)),
            });
            if (!response.ok) throw new Error(`transcribe start failed: ${response.status}`);
            setPhase('queued');
        } catch {
            setPhase('failed');
        }
    };

    const refreshModels = async () => {
        try {
            const response = await fetch('/api/models');
            if (!response.ok) return;
            const next: { models: ModelStatus[]; device: DeviceInfo | null } = await response.json();
            setModels(next.models);
            setDeviceInfo(next.device);
        } catch {
            // server unreachable: keep the last snapshot
        }
    };

    // Downloading also auto-starts the transcription the user came for.
    const beginDownload = (name: string) => {
        window.sessionStorage.setItem(DOWNLOAD_INTENT_KEY, name);
        setPendingModel(name);
        void (async () => {
            try {
                const response = await fetch(`/api/models/${name}/download`, { method: 'POST' });
                if (!response.ok) throw new Error(`download failed: ${response.status}`);
                await refreshModels();
            } catch {
                // surface the failed request as a retryable row error
                setModels((current) =>
                    current.map((entry) =>
                        entry.name === name
                            ? {
                                  ...entry,
                                  downloading: false,
                                  progress: {
                                      state: 'error',
                                      bytesDownloaded: 0,
                                      bytesTotal: 0,
                                      bytesPerSecond: 0,
                                      error: 'request failed',
                                  },
                              }
                            : entry,
                    ),
                );
            }
        })();
    };

    const cancelDownload = (name: string) => {
        window.sessionStorage.removeItem(DOWNLOAD_INTENT_KEY);
        if (pendingModel === name) setPendingModel(null);
        void (async () => {
            try {
                await fetch(`/api/models/${name}/download`, { method: 'DELETE' });
            } finally {
                await refreshModels();
            }
        })();
    };

    // Re-attach on open: a refresh leaves the job running server-side.
    useEffect(() => {
        let cancelled = false;
        void (async () => {
            try {
                const response = await fetch(`/api/projects/${projectId}/transcribe`);
                if (response.ok) {
                    const next: TranscribeStatus = await response.json();
                    if (cancelled) return;
                    setStatus(next);
                    setPhase(openPhase(next));
                }
            } catch {
                // server unreachable: stay at the picker
            } finally {
                if (!cancelled) setChecked(true);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [projectId]);

    // Load the model badges once; downloads are re-polled below.
    useEffect(() => {
        void refreshModels();
    }, []);

    const anyDownloading = models.some((entry) => entry.downloading || downloadPhase(entry.progress) === 'downloading');
    useInterval(() => void refreshModels(), anyDownloading || pendingModel !== null ? POLL_MS : null);

    // A finished download continues straight into the transcription run.
    useEffect(() => {
        const name = pendingModel;
        if (name === null) return;
        const entry = models.find((candidate) => candidate.name === name);
        if (!entry) return;
        const state = entry.progress?.state;
        if (entry.installed || shouldAutoTranscribe(downloadPhase(entry.progress), name, entry.name)) {
            window.sessionStorage.removeItem(DOWNLOAD_INTENT_KEY);
            setPendingModel(null);
            void start(name);
        } else if (state === 'error' || state === 'cancelled') {
            window.sessionStorage.removeItem(DOWNLOAD_INTENT_KEY);
            setPendingModel(null);
        }
    }, [models, pendingModel]);

    // Load the generated document once the run reaches review.
    useEffect(() => {
        if (phase !== 'review' || loaded) return;
        let cancelled = false;
        void loadSubtitleDoc(projectId).then(
            (doc) => {
                if (cancelled) return;
                setLoaded(doc);
                setRows(reviewRows(doc));
            },
            () => {
                if (!cancelled) setPhase('failed');
            },
        );
        return () => {
            cancelled = true;
        };
    }, [phase, loaded, projectId]);

    // Poll the status endpoint until the run reaches done or error — or gets
    // flagged stuck, which stops polling instead of continuing forever.
    useEffect(() => {
        if (phase !== 'queued' && phase !== 'running') return;
        if (stuck) return;
        let cancelled = false;
        const tick = async () => {
            if (inFlightRef.current) return;
            inFlightRef.current = true;
            try {
                const response = await fetch(`/api/projects/${projectId}/transcribe`);
                if (response.status === 404) return; // run not visible yet: keep polling
                if (!response.ok) throw new Error(`transcribe status failed: ${response.status}`);
                const next: TranscribeStatus = await response.json();
                if (cancelled) return;
                setStatus(next);
                setPhase(phaseOf(next));
            } catch {
                if (!cancelled) setPhase('failed');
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
    }, [phase, projectId, stuck]);

    // Record polled percents for the ETA rate and the stall clock, and flag
    // stuck once that clock passes the threshold (covers a job that never
    // leaves `queued`, not just a frozen `transcribing` percent).
    useEffect(() => {
        if (!status || (status.state !== 'queued' && status.state !== 'running')) return;
        const now = Date.now();
        if (status.progress !== lastProgressRef.current.progress) {
            lastProgressRef.current = { progress: status.progress, at: now };
        }
        setSamples((current) => [...current.slice(-9), { at: now, progress: status.progress }]);
        if (isStuck(lastProgressRef.current.at, now)) setStuck(true);
    }, [status]);

    const setRow = (id: number, patch: Partial<ReviewRow>) =>
        setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

    const accept = async () => {
        if (!loaded) return;
        const accepted = buildAcceptDoc(loaded, rows);
        setAcceptError(false);
        // The auto-chain trigger matrix (mode x completion): only a finished
        // run in mode Otomatis chains into speaker detection.
        const chainDiarize = shouldAutoChain(speakerMode, status?.state);
        try {
            await saveSubtitleDoc(projectId, accepted);
            onAccept(accepted, chainDiarize);
            // Otomatis: stay open through the chained diarize run instead of
            // closing immediately, so its progress reads as part of this flow.
            if (chainDiarize) setPhase('detecting');
            else onClose();
        } catch {
            setAcceptError(true);
        }
    };

    // The chained diarize run (started by EditorPage's onAccept) closes the
    // dialog itself once it reaches a terminal state.
    useEffect(() => {
        if (phase !== 'detecting') return;
        if (detectingDone(diarizeStatus)) onClose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, diarizeStatus]);

    // Back to the picker so a finished run does not lock the dialog to its review.
    const startOver = () => {
        setPhase('pick');
        setStatus(null);
        setLoaded(null);
        setRows([]);
        setSamples([]);
        setStuck(false);
        lastProgressRef.current = { progress: -1, at: Date.now() };
    };

    const startPressed = () => {
        const entry = models.find((candidate) => candidate.name === model);
        if (entry && !entry.installed) {
            beginDownload(model);
            return;
        }
        void start();
    };

    const included = rows.filter((row) => row.included).length;
    const missingModel = status?.model ?? model;
    const running = phase === 'starting' || phase === 'queued' || phase === 'running';
    const now = Date.now();
    const frozen = running && status?.phase === 'transcribing' && isFrozen(lastProgressRef.current.at, now);
    const progress = running ? progressDisplay(status, samples, lastProgressRef.current.at, now) : null;
    const audioDuration = audioDurationLabel(status?.audioDurationSecs);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('transcribe.title')}
                className="flex max-h-full w-full max-w-lg flex-col rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('transcribe.title')}</h2>
                    <button type="button" onClick={onClose} className={btnGhost}>
                        {t('transcribe.close')}
                    </button>
                </div>

                {(phase === 'pick' || phase === 'starting') && (
                    <>
                        <fieldset className="mt-4 space-y-2">
                            <legend className="text-xs font-medium text-muted">{t('transcribe.modelLabel')}</legend>
                            {WHISPER_CHOICES.map((choice) => {
                                const entry = models.find((candidate) => candidate.name === choice.model);
                                const rowPhase = downloadPhase(entry?.progress);
                                const progress = entry?.progress ?? null;
                                const installed = entry?.installed || rowPhase === 'done';
                                const percent = downloadPercent(progress);
                                return (
                                    <div key={choice.model} className="space-y-1">
                                        <label className="flex cursor-pointer items-start gap-2 rounded-sm border border-line px-3 py-2 hover:border-accent">
                                            <input
                                                type="radio"
                                                name="whisper-model"
                                                value={choice.model}
                                                checked={model === choice.model}
                                                onChange={() => setModel(choice.model)}
                                                className="mt-0.5"
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm">whisper {choice.model}</span>
                                                <span className="block text-[10px] text-muted">
                                                    {t(choice.hintKey)}
                                                </span>
                                            </span>
                                            {installed ? (
                                                <span className="rounded-sm border border-accent px-1.5 py-0.5 text-[10px] text-accent">
                                                    {t('transcribe.model.installed')}
                                                </span>
                                            ) : rowPhase !== 'downloading' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setModel(choice.model);
                                                        beginDownload(choice.model);
                                                    }}
                                                    className={btnSecondary}
                                                >
                                                    {t('transcribe.model.download')}
                                                </button>
                                            ) : null}
                                        </label>
                                        {rowPhase === 'downloading' && progress && (
                                            <div className="space-y-1 pl-6">
                                                <div className="flex items-center gap-2 text-xs text-muted">
                                                    <span>{t('transcribe.progress', { percent })}</span>
                                                    <span className="font-mono">
                                                        {t('transcribe.model.downloadedOf', {
                                                            downloaded: formatMegabytes(progress.bytesDownloaded),
                                                            total: formatMegabytes(progress.bytesTotal),
                                                        })}
                                                    </span>
                                                    <span>{formatSpeed(progress.bytesPerSecond)}</span>
                                                    {progress.etaSeconds != null && (
                                                        <span>
                                                            {t('transcribe.eta', {
                                                                time: formatDuration(progress.etaSeconds),
                                                            })}
                                                        </span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => cancelDownload(choice.model)}
                                                        className={`ml-auto ${btnGhost}`}
                                                    >
                                                        {t('transcribe.model.cancelDownload')}
                                                    </button>
                                                </div>
                                                <div
                                                    role="progressbar"
                                                    aria-label={t('transcribe.model.downloading')}
                                                    aria-valuemin={0}
                                                    aria-valuemax={100}
                                                    aria-valuenow={percent}
                                                    className="h-1 w-full overflow-hidden rounded-full border border-line bg-surface"
                                                >
                                                    <div
                                                        className="h-full bg-accent transition-all duration-500"
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        {rowPhase === 'error' && (
                                            <div className="space-y-1 pl-6">
                                                <p className="text-xs text-accent">
                                                    {t('transcribe.model.downloadFailed')}
                                                    {progress?.error ? ` — ${progress.error}` : ''}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    {canRetryDownload(rowPhase) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => beginDownload(choice.model)}
                                                            className={btnSecondary}
                                                        >
                                                            {t('transcribe.retry')}
                                                        </button>
                                                    )}
                                                    <details className="text-[10px] text-muted">
                                                        <summary>{t('transcribe.model.terminalFallback')}</summary>
                                                        <code className="mt-1 block rounded-sm border border-line bg-surface px-2 py-1">
                                                            {downloadCommand(choice.model)}
                                                        </code>
                                                    </details>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </fieldset>
                        <p className="mt-1 text-[10px] text-muted">{t('transcribe.device.resourceNote')}</p>
                        <fieldset className="mt-3">
                            <legend className="text-xs font-medium text-muted">{t('transcribe.languageLabel')}</legend>
                            <div className="mt-2 flex">
                                {LANGUAGE_CHOICES.map((choice, index) => (
                                    <label
                                        key={choice.language}
                                        className={[
                                            'cursor-pointer border border-line px-3 py-1.5 text-xs hover:border-accent',
                                            index > 0 && '-ml-px',
                                            language === choice.language
                                                ? 'relative z-10 border-accent bg-accent/10 text-accent'
                                                : 'text-muted',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                    >
                                        <input
                                            type="radio"
                                            name="whisper-language"
                                            value={choice.language}
                                            checked={language === choice.language}
                                            onChange={() => setLanguage(choice.language)}
                                            className="sr-only"
                                        />
                                        {t(choice.labelKey)}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <label className="mt-3 block">
                            <span className="text-xs font-medium text-muted">{t('transcribe.keywords.label')}</span>
                            <input
                                type="text"
                                value={keywords}
                                onChange={(event) => setKeywords(event.target.value)}
                                placeholder={t('transcribe.keywords.placeholder')}
                                className="mt-1 w-full rounded-sm border border-line bg-surface px-2 py-1 text-xs"
                            />
                            <span className="mt-1 block text-[10px] text-muted">{t('transcribe.keywords.hint')}</span>
                        </label>
                        <details className="mt-3 rounded-sm border border-line px-3 py-2">
                            <summary className="cursor-pointer text-xs font-medium text-muted">
                                {t('transcribe.advanced')}
                                {isCustomNoise(noise) && (
                                    <span className="ml-2 rounded-sm border border-accent px-1.5 py-0.5 text-[10px] text-accent">
                                        {t('transcribe.advanced.custom')}
                                    </span>
                                )}
                            </summary>
                            <div className="mt-3 space-y-3">
                                <label className="flex items-start gap-2">
                                    <input
                                        type="checkbox"
                                        checked={noise.vadEnabled}
                                        onChange={(event) => setNoise({ ...noise, vadEnabled: event.target.checked })}
                                    />
                                    <span>
                                        <span className="block text-xs">{t('transcribe.noise.vad')}</span>
                                        <span
                                            className="block text-[10px] text-muted"
                                            title={t('transcribe.noise.vadHint')}
                                        >
                                            {t('transcribe.noise.vadHint')}
                                        </span>
                                    </span>
                                </label>
                                <label className={`block ${noise.vadEnabled ? '' : 'opacity-50'}`}>
                                    <span className="flex items-baseline justify-between text-xs">
                                        <span>{t('transcribe.noise.vadThreshold')}</span>
                                        <span className="font-mono text-[10px] text-muted">
                                            {noise.vadThreshold.toFixed(2)}
                                        </span>
                                    </span>
                                    <input
                                        type="range"
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        value={noise.vadThreshold}
                                        disabled={!noise.vadEnabled}
                                        onChange={(event) =>
                                            setNoise({
                                                ...noise,
                                                vadThreshold: clampThreshold(Number(event.target.value)),
                                            })
                                        }
                                        aria-label={t('transcribe.noise.vadThreshold')}
                                        title={t('transcribe.noise.vadThresholdHint')}
                                        className="mt-1 w-full accent-accent"
                                    />
                                    <span className="block text-[10px] text-muted">
                                        {t('transcribe.noise.vadThresholdHint')}
                                    </span>
                                </label>
                                <label className="block">
                                    <span className="flex items-baseline justify-between text-xs">
                                        <span>{t('transcribe.noise.noSpeechThreshold')}</span>
                                        <span className="font-mono text-[10px] text-muted">
                                            {noise.noSpeechThreshold.toFixed(2)}
                                        </span>
                                    </span>
                                    <input
                                        type="range"
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        value={noise.noSpeechThreshold}
                                        onChange={(event) =>
                                            setNoise({
                                                ...noise,
                                                noSpeechThreshold: clampThreshold(Number(event.target.value)),
                                            })
                                        }
                                        aria-label={t('transcribe.noise.noSpeechThreshold')}
                                        title={t('transcribe.noise.noSpeechThresholdHint')}
                                        className="mt-1 w-full accent-accent"
                                    />
                                    <span className="block text-[10px] text-muted">
                                        {t('transcribe.noise.noSpeechThresholdHint')}
                                    </span>
                                </label>
                                <label className="flex items-start gap-2">
                                    <input
                                        type="checkbox"
                                        checked={noise.denoise}
                                        onChange={(event) => setNoise({ ...noise, denoise: event.target.checked })}
                                    />
                                    <span>
                                        <span className="block text-xs">{t('transcribe.noise.denoise')}</span>
                                        <span
                                            className="block text-[10px] text-muted"
                                            title={t('transcribe.noise.denoiseHint')}
                                        >
                                            {t('transcribe.noise.denoiseHint')}
                                        </span>
                                    </span>
                                </label>
                                <fieldset>
                                    <legend className="text-xs font-medium text-muted">
                                        {t('transcribe.device.label')}
                                    </legend>
                                    <div className="mt-2 flex">
                                        {DEVICE_CHOICES.map((choice, index) => (
                                            <label
                                                key={choice.device}
                                                className={[
                                                    'cursor-pointer border border-line px-3 py-1.5 text-xs hover:border-accent',
                                                    index > 0 && '-ml-px',
                                                    device === choice.device
                                                        ? 'relative z-10 border-accent bg-accent/10 text-accent'
                                                        : 'text-muted',
                                                ]
                                                    .filter(Boolean)
                                                    .join(' ')}
                                            >
                                                <input
                                                    type="radio"
                                                    name="whisper-device"
                                                    value={choice.device}
                                                    checked={device === choice.device}
                                                    onChange={() => setDevice(choice.device)}
                                                    className="sr-only"
                                                />
                                                {t(choice.labelKey)}
                                            </label>
                                        ))}
                                    </div>
                                    <p className="mt-1 text-[10px] text-muted">
                                        {t('transcribe.device.using', {
                                            device: deviceInfo
                                                ? `${deviceInfo.backend === 'vulkan' ? 'GPU' : 'CPU'}: ${deviceInfo.name}`
                                                : t('transcribe.device.detecting'),
                                        })}
                                    </p>
                                </fieldset>
                            </div>
                        </details>
                        <button
                            type="button"
                            onClick={startPressed}
                            disabled={!startEnabled(phase, checked)}
                            className={`mt-4 self-start ${btnPrimary}`}
                        >
                            {t('transcribe.start')}
                        </button>
                    </>
                )}

                {running && stuck && (
                    <div className="mt-4 space-y-2">
                        <p className="text-sm font-medium text-ink">{t('transcribe.stuck')}</p>
                        <button type="button" onClick={startPressed} className={btnPrimary}>
                            {t('transcribe.retry')}
                        </button>
                    </div>
                )}

                {running && !stuck && (
                    <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2">
                            <span
                                className="h-3 w-3 animate-spin rounded-full border border-muted border-t-accent"
                                aria-hidden
                            />
                            <span className="text-xs text-muted">
                                {t(phaseLabelKey(status, phase))}
                                {progress
                                    ? ` ${t(progress.estimated ? 'transcribe.progress.estimate' : 'transcribe.progress', { percent: progress.percent })}`
                                    : ''}
                            </span>
                            {progress?.etaSeconds != null && (
                                <span className="ml-auto text-xs text-muted">
                                    {t(progress.estimated ? 'transcribe.eta.estimate' : 'transcribe.eta', {
                                        time: formatDuration(progress.etaSeconds),
                                    })}
                                </span>
                            )}
                        </div>
                        {audioDuration && (
                            <p className="text-[10px] text-muted">
                                {t('transcribe.audioDuration', { duration: audioDuration })}
                            </p>
                        )}
                        <div
                            role="progressbar"
                            aria-label={t('transcribe.title')}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={progress?.percent ?? 0}
                            className="h-1 w-full overflow-hidden rounded-full border border-line bg-surface"
                        >
                            <div
                                className="h-full bg-accent transition-all duration-500"
                                style={{ width: `${progress?.percent ?? 0}%` }}
                            />
                        </div>
                        {frozen && <p className="text-[10px] text-muted">{t('transcribe.frozenNotice')}</p>}
                        {status?.gpuFallback && (
                            <p className="text-[10px] text-muted">{t('transcribe.device.gpuFallbackNotice')}</p>
                        )}
                    </div>
                )}

                {phase === 'detecting' && (
                    <div className="mt-4 space-y-2" data-transcribe-detecting>
                        <div className="flex items-center gap-2">
                            <span
                                className="h-3 w-3 animate-spin rounded-full border border-muted border-t-accent"
                                aria-hidden
                            />
                            <span className="text-xs text-muted">{t('transcribe.phase.detectingSpeakers')}</span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label={t('transcribe.phase.detectingSpeakers')}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={diarizeStatus?.progress ?? 0}
                            className="h-1 w-full overflow-hidden rounded-full border border-line bg-surface"
                        >
                            <div
                                className="h-full bg-accent transition-all duration-500"
                                style={{ width: `${diarizeStatus?.progress ?? 0}%` }}
                            />
                        </div>
                    </div>
                )}

                {phase === 'review' && loaded && (
                    <>
                        <h3 className="mt-3 text-xs font-medium">{t('transcribe.reviewTitle')}</h3>
                        <p className="mt-1 text-xs text-muted">{t('transcribe.reviewHint')}</p>
                        <p className="mt-1 text-xs text-muted">
                            {t('transcribe.languageLabel')}: {t(languageLabelKey(status?.language ?? language))}
                        </p>
                        <ul className="mt-2 min-h-0 grow overflow-y-auto border-y border-line">
                            {rows.map((row, index) => (
                                <li
                                    key={row.id}
                                    className="flex items-center gap-2 border-b border-line py-1.5 last:border-b-0"
                                >
                                    <input
                                        type="checkbox"
                                        checked={row.included}
                                        onChange={(event) => setRow(row.id, { included: event.target.checked })}
                                        aria-label={t('transcribe.include', { index: index + 1 })}
                                    />
                                    <span className="w-24 shrink-0 font-mono text-[10px] text-muted">
                                        {timecode(loaded.fps, row.startFrame)}–{timecode(loaded.fps, row.endFrame)}
                                    </span>
                                    <input
                                        type="text"
                                        value={row.text}
                                        disabled={!row.included}
                                        onChange={(event) => setRow(row.id, { text: event.target.value })}
                                        className="min-w-0 grow rounded-sm border border-line bg-surface px-2 py-1 text-xs disabled:opacity-50"
                                    />
                                </li>
                            ))}
                        </ul>
                        <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs text-muted">
                                {t('transcribe.includedCount', { included, total: rows.length })}
                            </span>
                            <button type="button" onClick={startOver} className={`ml-auto ${btnGhost}`}>
                                {t('transcribe.startOver')}
                            </button>
                            <button type="button" onClick={onClose} className={btnSecondary}>
                                {t('transcribe.cancel')}
                            </button>
                            <button type="button" onClick={accept} className={btnPrimary}>
                                {t('transcribe.acceptAll')}
                            </button>
                        </div>
                        {acceptError && <p className="mt-1 text-xs text-accent">{t('cues.saveError')}</p>}
                    </>
                )}

                {phase === 'failed' && (
                    <div className="mt-4 space-y-2">
                        <p className="text-sm font-medium text-ink">{t('transcribe.stage.error')}</p>
                        <p className="text-xs text-muted">{t('error.transcribeFailed')}</p>
                        {status?.error && (
                            <p className="font-mono text-[10px] text-muted">
                                {t('error.detail')}: {status.error}
                            </p>
                        )}
                        <button type="button" onClick={startPressed} className={btnPrimary}>
                            {t('transcribe.retry')}
                        </button>
                    </div>
                )}

                {phase === 'missing-model' && (
                    <div className="mt-4 space-y-2">
                        <p className="text-xs text-muted">{t('transcribe.missingModel', { model: missingModel })}</p>
                        <p className="text-xs text-muted">{t('transcribe.missingModelHint')}</p>
                        <button
                            type="button"
                            onClick={() => {
                                beginDownload(missingModel);
                                setPhase('pick');
                            }}
                            className={btnPrimary}
                        >
                            {t('transcribe.model.download')}
                        </button>
                        <details className="text-[10px] text-muted">
                            <summary>{t('transcribe.model.terminalFallback')}</summary>
                            <code className="mt-1 block rounded-sm border border-line bg-surface px-2 py-1">
                                {downloadCommand(missingModel)}
                            </code>
                        </details>
                    </div>
                )}
            </div>
        </div>
    );
}
