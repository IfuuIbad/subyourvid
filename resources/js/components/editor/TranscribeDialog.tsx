// Auto-subtitle flow: pick a whisper model, run the transcription job with live
// progress, review the generated cues, then accept them into the timeline.

import { useEffect, useRef, useState } from 'react';

import { useT } from '../../i18n';
import { timecode } from '../../../../lib/time';
import type { SubtitleDoc } from '../../../../lib/subtitle';
import {
    WHISPER_CHOICES,
    buildAcceptDoc,
    downloadCommand,
    openPhase,
    phaseOf,
    reviewRows,
    stageKey,
    startEnabled,
    type Phase,
    type ReviewRow,
    type TranscribeStatus,
    type WhisperChoice,
} from '../../lib/transcribe';
import { loadSubtitleDoc, saveSubtitleDoc } from '../../lib/subtitleApi';

const POLL_MS = 1000;

interface TranscribeDialogProps {
    projectId: number;
    onClose: () => void;
    /** The reviewed document is already PUT; this just lands it in the editor. */
    onAccept: (doc: SubtitleDoc) => void;
}

export function TranscribeDialog({ projectId, onClose, onAccept }: TranscribeDialogProps) {
    const t = useT();
    const [model, setModel] = useState<WhisperChoice>('small');
    const [phase, setPhase] = useState<Phase>('pick');
    const [status, setStatus] = useState<TranscribeStatus | null>(null);
    const [loaded, setLoaded] = useState<SubtitleDoc | null>(null);
    const [rows, setRows] = useState<ReviewRow[]>([]);
    const [copied, setCopied] = useState(false);
    const [acceptError, setAcceptError] = useState(false);
    const [checked, setChecked] = useState(false);
    const inFlightRef = useRef(false);

    const start = async () => {
        setPhase('starting');
        setStatus(null);
        try {
            const response = await fetch(`/api/projects/${projectId}/transcribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ model }),
            });
            if (!response.ok) throw new Error(`transcribe start failed: ${response.status}`);
            setPhase('queued');
        } catch {
            setPhase('failed');
        }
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

    // Poll the status endpoint until the run reaches done or error.
    useEffect(() => {
        if (phase !== 'queued' && phase !== 'running') return;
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
    }, [phase, projectId]);

    const setRow = (id: number, patch: Partial<ReviewRow>) =>
        setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

    const accept = async () => {
        if (!loaded) return;
        const accepted = buildAcceptDoc(loaded, rows);
        setAcceptError(false);
        try {
            await saveSubtitleDoc(projectId, accepted);
            onAccept(accepted);
        } catch {
            setAcceptError(true);
        }
    };

    // Back to the picker so a finished run does not lock the dialog to its review.
    const startOver = () => {
        setPhase('pick');
        setStatus(null);
        setLoaded(null);
        setRows([]);
    };

    const included = rows.filter((row) => row.included).length;
    const missingModel = status?.model ?? model;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('transcribe.title')}
                className="flex max-h-full w-full max-w-lg flex-col rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('transcribe.title')}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                    >
                        {t('transcribe.close')}
                    </button>
                </div>

                {(phase === 'pick' || phase === 'starting') && (
                    <>
                        <fieldset className="mt-4 space-y-2">
                            <legend className="text-xs font-medium text-muted">{t('transcribe.modelLabel')}</legend>
                            {WHISPER_CHOICES.map((choice) => (
                                <label
                                    key={choice.model}
                                    className="flex cursor-pointer items-center gap-2 rounded-sm border border-line px-3 py-2 hover:border-accent"
                                >
                                    <input
                                        type="radio"
                                        name="whisper-model"
                                        value={choice.model}
                                        checked={model === choice.model}
                                        onChange={() => setModel(choice.model)}
                                    />
                                    <span className="text-sm">whisper {choice.model}</span>
                                    <span className="ml-auto text-xs text-muted">{t(choice.hintKey)}</span>
                                </label>
                            ))}
                        </fieldset>
                        <button
                            type="button"
                            onClick={start}
                            disabled={!startEnabled(phase, checked)}
                            className="mt-4 self-start rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10 disabled:opacity-50"
                        >
                            {t('transcribe.start')}
                        </button>
                    </>
                )}

                {(phase === 'starting' || phase === 'queued' || phase === 'running') && (
                    <div className="mt-4 flex items-center gap-2">
                        <span
                            className="h-3 w-3 animate-spin rounded-full border border-muted border-t-accent"
                            aria-hidden
                        />
                        <span className="text-xs text-muted">{t(stageKey(phase))}</span>
                        {status && (
                            <span className="text-xs text-muted">
                                {t('transcribe.progress', { percent: status.progress })}
                            </span>
                        )}
                    </div>
                )}

                {phase === 'review' && loaded && (
                    <>
                        <h3 className="mt-3 text-xs font-medium">{t('transcribe.reviewTitle')}</h3>
                        <p className="mt-1 text-xs text-muted">{t('transcribe.reviewHint')}</p>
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
                            <button
                                type="button"
                                onClick={startOver}
                                className="ml-auto rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                            >
                                {t('transcribe.startOver')}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                            >
                                {t('transcribe.cancel')}
                            </button>
                            <button
                                type="button"
                                onClick={accept}
                                className="rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                            >
                                {t('transcribe.acceptAll')}
                            </button>
                        </div>
                        {acceptError && <p className="mt-1 text-xs text-accent">{t('cues.saveError')}</p>}
                    </>
                )}

                {phase === 'failed' && (
                    <div className="mt-4 space-y-2">
                        <p className="text-xs text-muted">{t('transcribe.stage.error')}</p>
                        {status?.error && <p className="text-xs text-muted">{status.error}</p>}
                        <button
                            type="button"
                            onClick={start}
                            className="rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                        >
                            {t('transcribe.retry')}
                        </button>
                    </div>
                )}

                {phase === 'missing-model' && (
                    <div className="mt-4 space-y-2">
                        <p className="text-xs text-muted">{t('transcribe.missingModel', { model: missingModel })}</p>
                        <p className="text-xs text-muted">{t('transcribe.missingModelHint')}</p>
                        <div className="flex items-center gap-2">
                            <code className="grow rounded-sm border border-line bg-surface px-2 py-1 text-xs">
                                {downloadCommand(missingModel)}
                            </code>
                            <button
                                type="button"
                                onClick={() => {
                                    void navigator.clipboard
                                        ?.writeText(downloadCommand(missingModel))
                                        .then(() => setCopied(true));
                                }}
                                className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                            >
                                {copied ? t('transcribe.copied') : t('transcribe.copyCommand')}
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={start}
                            className="rounded-sm border border-accent px-2 py-1 text-xs text-accent hover:bg-accent/10"
                        >
                            {t('transcribe.retry')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
