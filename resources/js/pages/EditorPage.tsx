import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';

import { CheatSheet } from '../components/CheatSheet';
import { LanguageToggle } from '../components/LanguageToggle';
import { ResizeHandle } from '../components/ResizeHandle';
import { ThemeToggle } from '../components/ThemeToggle';
import { CueListPanel, type SaveState } from '../components/editor/CueListPanel';
import { PreviewPanel, type PlayerHandle } from '../components/editor/PreviewPanel';
import { PropertiesPanel, type StyleScope } from '../components/editor/PropertiesPanel';
import { TimelinePanel } from '../components/editor/TimelinePanel';
import { TimingInspector } from '../components/editor/TimingInspector';
import { useT } from '../i18n';
import { handleEditorKey, type LayerEdge, type PlayerActions, type Tool } from '../lib/editorKeys';
import { clamp, defaultPanelSizes, readPanelSizes, savePanelSizes, type PanelSizes } from '../lib/panels';
import {
    createDoc,
    moveSegment,
    outputRangeOf,
    removeSegment,
    splitSegment,
    trimSegment,
    type EditorDoc,
} from '../../../lib/editor-doc';
import {
    DOCUMENT_VERSION,
    addCue,
    cueAt,
    cueById,
    mergeWithNext,
    overlaps,
    removeCue,
    setStyle,
    setTiming,
    shiftAll,
    splitCue,
    toJson,
    updateText,
    type SubtitleDoc,
} from '../../../lib/subtitle';
import { defaultTextStyle, type CueStyle, type TextStyle } from '../../../lib/style';
import { outputToSource, totalFrames } from '../../../lib/timeline';
import { loadSubtitleDoc, saveSubtitleDoc } from '../lib/subtitleApi';
import { timecode, toFrame, toSeconds, type Fps } from '../../../lib/time';
import { emptyStack, push, redo, undo, type UndoStack } from '../../../lib/undo';
import type { Cue, Project, Selection } from '../types/editor';

const MOCK_FPS: Fps = { numerator: 30, denominator: 1 };
const COALESCE_MS = 800;
const MOCK_DURATION_SECONDS = 225;
const MOCK_DURATION_FRAMES = MOCK_DURATION_SECONDS * MOCK_FPS.numerator;

// Stand-in fixture until the project API lands: cue times in seconds.
const MOCK_CUES: Array<{ id: number; start: number; end: number }> = [
    { id: 1, start: 1.2, end: 4.8 },
    { id: 2, start: 5.2, end: 9.0 },
    { id: 3, start: 9.4, end: 13.6 },
    { id: 4, start: 14.0, end: 18.2 },
    { id: 5, start: 18.8, end: 22.4 },
    { id: 6, start: 23.0, end: 27.5 },
];

export default function EditorPage() {
    const t = useT();
    const [sizes, setSizes] = useState<PanelSizes>(defaultPanelSizes);
    const [selection, setSelection] = useState<Selection>({ kind: 'cue', id: 1 });
    const [showCheatSheet, setShowCheatSheet] = useState(false);
    const [showExport, setShowExport] = useState(false);
    const [showPalette, setShowPalette] = useState(false);
    const [flash, setFlash] = useState<string | null>(null);
    const [zoom, setZoom] = useState(0); // 0 = fit timeline to width on mount
    const [tool, setTool] = useState<Tool>('select');
    const [snap, setSnap] = useState(true);
    const [frameGrid, setFrameGrid] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [baseStyle, setBaseStyle] = useState<TextStyle>(defaultTextStyle());
    const [cueStyles, setCueStyles] = useState<Record<number, CueStyle>>({});
    const [styleScope, setStyleScope] = useState<StyleScope>('base');

    // Demo cue texts re-translate on language switch.
    const mockTexts: Record<number, string> = {
        1: t('mock.cue1'),
        2: t('mock.cue2'),
        3: t('mock.cue3'),
        4: t('mock.cue4'),
        5: t('mock.cue5'),
        6: t('mock.cue6'),
    };

    const [doc, setDoc] = useState<EditorDoc>(() =>
        createDoc(
            MOCK_DURATION_FRAMES,
            MOCK_CUES.map((cue) => ({
                id: cue.id,
                startFrame: toFrame(MOCK_FPS, cue.start),
                endFrame: toFrame(MOCK_FPS, cue.end),
                text: mockTexts[cue.id],
            })),
        ),
    );
    const [history, setHistory] = useState<UndoStack<EditorDoc>>(emptyStack<EditorDoc>);

    const docRef = useRef(doc);
    docRef.current = doc;
    const currentTimeRef = useRef(currentTime);
    currentTimeRef.current = currentTime;
    const trimBeforeRef = useRef<EditorDoc | null>(null);
    const lastTrimFrameRef = useRef<number | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const playerRef = useRef<PlayerHandle>(null);
    const nextIdRef = useRef(1);
    const lastSavedJsonRef = useRef<string | null>(null);
    const saveSeqRef = useRef(0);
    const lastTextEditAtRef = useRef(0);
    const [saveState, setSaveState] = useState<SaveState>('idle');
    const [docMeta, setDocMeta] = useState<{ version: number; fps: Fps } | null>(null);

    const mockProject: Project = {
        id: 1,
        name: t('mock.project1'),
        duration: MOCK_DURATION_SECONDS,
        updatedAt: '2026-12-08',
        status: 'draft',
        fps: MOCK_FPS,
        videoSrc: '/media/sample.mp4',
    };

    const fps = docMeta?.fps ?? MOCK_FPS;
    const realDocLoaded = lastSavedJsonRef.current !== null;
    const textFor = (cue: { id: number; text: string }): string =>
        realDocLoaded ? cue.text : (mockTexts[cue.id] ?? cue.text);
    const overlapIds = useMemo(() => new Set(overlaps(doc).flat()), [doc]);

    const displayCues: Cue[] = useMemo(
        () =>
            doc.cues.map((cue) => ({
                id: cue.id,
                start: toSeconds(fps, cue.startFrame),
                end: toSeconds(fps, cue.endFrame),
                text: textFor(cue),
            })),
        // textFor is rebuilt per render for live re-translation.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [doc, fps],
    );

    const selectedCueId = selection?.kind === 'cue' ? selection.id : null;

    const segmentReadout = useMemo(() => {
        if (selection?.kind !== 'segment') return undefined;
        const segment = doc.timeline.segments.find((candidate) => candidate.id === selection.id);
        if (!segment) return undefined;
        const range = outputRangeOf(doc.timeline, segment.id);
        return {
            sourceIn: timecode(MOCK_FPS, segment.sourceIn),
            sourceOut: timecode(MOCK_FPS, segment.sourceOut),
            duration: timecode(MOCK_FPS, segment.sourceOut - segment.sourceIn),
            outputRange: `${timecode(MOCK_FPS, range.start)} – ${timecode(MOCK_FPS, range.end)}`,
        };
    }, [selection, doc]);

    const applyOp = (label: string, next: EditorDoc) => {
        setHistory((stack) => push(stack, { label, before: docRef.current, after: next }));
        setDoc(next);
    };

    const applyUndo = () => {
        const result = undo(history, doc);
        if (result) {
            setHistory(result.stack);
            setDoc(result.state);
        }
    };

    const applyRedo = () => {
        const result = redo(history, doc);
        if (result) {
            setHistory(result.stack);
            setDoc(result.state);
        }
    };

    // Timeline drags: previews apply immediately, one undo entry lands on release.
    const handleTrim = useCallback((id: number, edge: 'in' | 'out', newSourceFrame: number) => {
        if (newSourceFrame === lastTrimFrameRef.current) return;
        lastTrimFrameRef.current = newSourceFrame;
        trimBeforeRef.current ??= docRef.current;
        setDoc((current) => {
            try {
                return trimSegment(current, id, edge, newSourceFrame);
            } catch {
                return current; // mid-drag target invalid: keep the last valid preview
            }
        });
    }, []);

    const handleDragEnd = useCallback(() => {
        lastTrimFrameRef.current = null;
        const before = trimBeforeRef.current;
        trimBeforeRef.current = null;
        if (before && before !== docRef.current) {
            setHistory((stack) => push(stack, { label: 'trim segment', before, after: docRef.current }));
        }
    }, []);

    const handleReorder = useCallback((id: number, newPos: number) => {
        const before = docRef.current;
        try {
            const next = moveSegment(before, id, newPos);
            setHistory((stack) => push(stack, { label: 'reorder segment', before, after: next }));
            setDoc(next);
        } catch {
            // invalid target position: nothing changes
        }
    }, []);

    // Cue ops run through the shared undo stack over a scratch subtitle draft.
    const applyCueOp = <T,>(label: string, mutate: (draft: SubtitleDoc) => T, coalesce = false): T | undefined => {
        const before = docRef.current;
        const draft: SubtitleDoc = {
            version: docMeta?.version ?? DOCUMENT_VERSION,
            fps,
            cues: before.cues.map((cue) => ({ ...cue })),
            nextId: nextIdRef.current,
        };
        let result: T;
        try {
            result = mutate(draft);
        } catch {
            return undefined; // mirror op guard rejected the change: nothing moves
        }
        nextIdRef.current = draft.nextId;
        const next: EditorDoc = { ...before, cues: draft.cues };
        if (coalesce && Date.now() - lastTextEditAtRef.current < COALESCE_MS) {
            setHistory((stack) => {
                const top = stack.past[stack.past.length - 1];
                if (!top || top.label !== label) return push(stack, { label, before, after: next });
                return { ...stack, past: [...stack.past.slice(0, -1), { ...top, after: next }] };
            });
        } else {
            setHistory((stack) => push(stack, { label, before, after: next }));
        }
        lastTextEditAtRef.current = Date.now();
        setDoc(next);
        return result;
    };

    const selectCue = (id: number) => {
        setSelection({ kind: 'cue', id });
        const cue = cueById(docRef.current, id);
        const video = videoRef.current;
        if (cue && video) {
            video.currentTime = toSeconds(fps, cue.startFrame);
            setCurrentTime(video.currentTime);
        }
    };

    const handleEditText = (id: number, text: string) =>
        applyCueOp('edit cue text', (draft) => updateText(draft, id, text), true);

    const handleSetTiming = (id: number, startFrame: number, endFrame: number) =>
        applyCueOp('set cue timing', (draft) => setTiming(draft, id, startFrame, endFrame));

    const handleAddCue = () => {
        const at = toFrame(fps, currentTimeRef.current);
        const id = applyCueOp('add cue', (draft) => addCue(draft, at, at + 30, ''));
        if (id !== undefined) setSelection({ kind: 'cue', id });
    };

    const handleDuplicateCue = (id: number) => {
        const copy = applyCueOp('duplicate cue', (draft) => {
            const source = cueById(draft, id);
            if (!source) throw new Error(`cue ${id} not found`);
            const created = addCue(draft, source.startFrame, source.endFrame, source.text);
            if (source.style) setStyle(draft, created, source.style);
            return created;
        });
        if (copy !== undefined) setSelection({ kind: 'cue', id: copy });
    };

    const handleDeleteCue = (id: number) => {
        const removed = applyCueOp('delete cue', (draft) => removeCue(draft, id));
        if (removed && selection?.kind === 'cue' && selection.id === id) setSelection(null);
    };

    const handleSplitCue = (id: number) => {
        const at = toFrame(fps, currentTimeRef.current);
        applyCueOp('split cue', (draft) => splitCue(draft, id, at));
    };

    const handleMergeCue = (id: number) => applyCueOp('merge cue', (draft) => mergeWithNext(draft, id));

    const handleShiftAll = (delta: number) => applyCueOp('shift cues', (draft) => shiftAll(draft, delta));

    const handleFrame = useCallback((_frame: number, seconds: number) => setCurrentTime(seconds), []);

    useEffect(() => {
        setSizes(readPanelSizes());
    }, []);

    useEffect(() => {
        // Skip the mount write so stored sizes are never clobbered before load.
        if (sizes !== defaultPanelSizes) savePanelSizes(sizes);
    }, [sizes]);

    useEffect(() => {
        if (!showCheatSheet && !showExport && !showPalette) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setShowCheatSheet(false);
                setShowExport(false);
                setShowPalette(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showCheatSheet, showExport, showPalette]);

    const playheadFrameNow = () => toFrame(fps, currentTimeRef.current);

    const syncTimeFromVideo = () => {
        const video = videoRef.current;
        if (video) setCurrentTime(video.currentTime);
    };

    const player: PlayerActions = {
        togglePlay: () => playerRef.current?.togglePlay(),
        stepFrames: (delta) => {
            playerRef.current?.stepFrames(delta);
            syncTimeFromVideo();
        },
        seekToFrame: (frame) => {
            playerRef.current?.seekToFrame(frame);
            syncTimeFromVideo();
        },
        seekToEnd: () => {
            playerRef.current?.seekToEnd();
            syncTimeFromVideo();
        },
        shuttle: (direction) => playerRef.current?.shuttle(direction),
    };

    const selectCueByOffset = (delta: number) => {
        const cuesByStart = [...docRef.current.cues].sort((a, b) => a.startFrame - b.startFrame || a.id - b.id);
        if (cuesByStart.length === 0) return;
        const currentId = selection?.kind === 'cue' ? selection.id : null;
        const index = cuesByStart.findIndex((cue) => cue.id === currentId);
        const nextIndex = Math.min(cuesByStart.length - 1, Math.max(0, (index === -1 ? 0 : index) + delta));
        selectCue(cuesByStart[nextIndex].id);
    };

    // Keyboard layer ops act on the selection: a cue bar or a video segment bar.
    const handleSplitSelected = () => {
        const at = playheadFrameNow();
        if (selection?.kind === 'segment') {
            const span = outputRangeOf(doc.timeline, selection.id);
            if (span.start < at && at < span.end) applyOp('split segment', splitSegment(doc, at));
        } else if (selection?.kind === 'cue') {
            handleSplitCue(selection.id);
        }
    };

    const handleDeleteSelected = () => {
        if (selection?.kind === 'segment') {
            try {
                applyOp('delete segment', removeSegment(doc, selection.id));
                setSelection(null);
            } catch {
                // a timeline needs at least one segment
            }
        } else if (selection?.kind === 'cue') {
            handleDeleteCue(selection.id);
        }
    };

    const handleTrimSelected = (edge: LayerEdge) => {
        const at = playheadFrameNow();
        if (selection?.kind === 'cue') {
            const cue = cueById(doc, selection.id);
            if (!cue) return;
            if (edge === 'in') handleSetTiming(cue.id, Math.min(Math.max(0, at), cue.endFrame - 1), cue.endFrame);
            else handleSetTiming(cue.id, cue.startFrame, Math.max(cue.startFrame + 1, at));
        } else if (selection?.kind === 'segment') {
            const span = outputRangeOf(doc.timeline, selection.id);
            if (!(span.start < at && at < span.end)) return;
            try {
                const source = outputToSource(doc.timeline, at);
                applyOp('trim segment', trimSegment(doc, selection.id, edge, source));
            } catch {
                // invalid trim (crossing or overlapping): nothing changes
            }
        }
    };

    const handleMoveSelected = (edge: LayerEdge) => {
        const at = playheadFrameNow();
        if (selection?.kind === 'cue') {
            const cue = cueById(doc, selection.id);
            if (!cue) return;
            const length = cue.endFrame - cue.startFrame;
            if (edge === 'in') handleSetTiming(cue.id, at, at + length);
            else handleSetTiming(cue.id, at - length, at);
        } else if (selection?.kind === 'segment') {
            // Move so the segment's output start ('in') or end ('out') lands at the playhead.
            const segment = doc.timeline.segments.find((candidate) => candidate.id === selection.id);
            if (!segment) return;
            const target = edge === 'in' ? at : at - (segment.sourceOut - segment.sourceIn);
            let pos = 0;
            let start = 0;
            for (const other of doc.timeline.segments) {
                if (other.id === selection.id) continue;
                const end = start + (other.sourceOut - other.sourceIn);
                if (end <= target) pos++;
                start = end;
            }
            try {
                applyOp('move segment', moveSegment(doc, selection.id, pos));
            } catch {
                // invalid position: nothing changes
            }
        }
    };

    const handleSnapshot = () => {
        try {
            window.localStorage.setItem(
                'subyourvid.snapshot',
                JSON.stringify({
                    version: docMeta?.version ?? DOCUMENT_VERSION,
                    fps,
                    cues: docRef.current.cues,
                    timeline: docRef.current.timeline,
                }),
            );
            setFlash(t('editor.snapshotSaved'));
            window.setTimeout(() => setFlash(null), 2000);
        } catch {
            // storage unavailable: the snapshot is best-effort
        }
    };

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            handleEditorKey(event, {
                player,
                undo: applyUndo,
                redo: applyRedo,
                snapshot: handleSnapshot,
                openExport: () => setShowExport(true),
                openPalette: () => setShowPalette(true),
                toggleCheatSheet: () => setShowCheatSheet((open) => !open),
                zoomBy: (factor) => setZoom((current) => clamp((current > 0 ? current : 16) * factor, 2, 400)),
                setTool,
                selectNextCue: () => selectCueByOffset(1),
                selectPrevCue: () => selectCueByOffset(-1),
                splitSelected: handleSplitSelected,
                deleteSelected: handleDeleteSelected,
                trimSelected: handleTrimSelected,
                moveSelected: handleMoveSelected,
            });
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    // Load the real subtitle document once; the server re-validates on save.
    useEffect(() => {
        let cancelled = false;
        loadSubtitleDoc(mockProject.id)
            .then((loaded) => {
                if (cancelled) return;
                lastSavedJsonRef.current = JSON.stringify(toJson(loaded));
                setDocMeta({ version: loaded.version, fps: loaded.fps });
                setDoc((current) => ({ ...current, cues: loaded.cues }));
                setSaveState('idle');
            })
            .catch(() => {
                if (!cancelled) setSaveState('error');
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Debounced autosave: 800ms after the last change the whole doc goes up.
    useEffect(() => {
        if (lastSavedJsonRef.current === null) return; // never clobber a doc we didn't load
        const meta = { version: docMeta?.version ?? DOCUMENT_VERSION, fps };
        const payload = JSON.stringify({ ...meta, cues: doc.cues });
        if (payload === lastSavedJsonRef.current) return;
        const seq = ++saveSeqRef.current;
        setSaveState('saving');
        const timer = window.setTimeout(() => {
            saveSubtitleDoc(mockProject.id, { ...meta, cues: doc.cues, nextId: nextIdRef.current })
                .then(() => {
                    if (seq === saveSeqRef.current) {
                        lastSavedJsonRef.current = payload;
                        setSaveState('saved');
                    }
                })
                .catch(() => {
                    if (seq === saveSeqRef.current) setSaveState('error');
                });
        }, 800);
        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [doc, docMeta, fps]);

    return (
        <>
            <Head title={mockProject.name} />

            <div className="flex h-screen flex-col overflow-hidden bg-surface text-ink">
                <header className="flex items-center justify-between border-b border-line bg-panel px-4 py-2">
                    <div className="flex items-center gap-3">
                        <Link href="/dashboard" className="text-xs text-muted hover:text-ink">
                            {t('editor.back')}
                        </Link>
                        <h1 className="text-sm font-medium">{mockProject.name}</h1>
                        <span className="rounded-sm border border-line px-1.5 py-0.5 text-[10px] tracking-wide text-muted uppercase">
                            {t(`status.${mockProject.status}`)}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {flash && <span className="text-xs text-accent">{flash}</span>}
                        <button
                            type="button"
                            onClick={() => setShowCheatSheet(true)}
                            className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                        >
                            {t('editor.shortcuts')}
                        </button>
                        <LanguageToggle />
                        <ThemeToggle />
                    </div>
                </header>

                <div className="flex min-h-0 flex-1 overflow-hidden p-1">
                    <div className="flex shrink-0 flex-col gap-1" style={{ width: sizes.cueWidth }}>
                        <CueListPanel
                            cues={doc.cues}
                            fps={fps}
                            playheadFrame={toFrame(fps, currentTime)}
                            selectedCueId={selectedCueId}
                            activeCueId={cueAt(doc, toFrame(fps, currentTime))?.id ?? null}
                            overlapIds={overlapIds}
                            cueStyles={cueStyles}
                            saveState={saveState}
                            onSelect={selectCue}
                            onEditText={handleEditText}
                            onAdd={handleAddCue}
                            onDuplicate={handleDuplicateCue}
                            onDelete={handleDeleteCue}
                            onSplit={handleSplitCue}
                            onMerge={handleMergeCue}
                            onShiftAll={handleShiftAll}
                            className="min-h-0 flex-1"
                        />
                        <TimingInspector
                            cue={selectedCueId === null ? undefined : cueById(doc, selectedCueId)}
                            fps={fps}
                            playheadFrame={toFrame(fps, currentTime)}
                            onSetTiming={handleSetTiming}
                            className="shrink-0"
                        />
                    </div>
                    <ResizeHandle
                        orientation="vertical"
                        label={t('resize.cueList')}
                        onDelta={(delta) =>
                            setSizes((current) => ({ ...current, cueWidth: clamp(current.cueWidth + delta, 180, 480) }))
                        }
                    />

                    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1">
                        <PreviewPanel
                            ref={playerRef}
                            project={{ ...mockProject, fps }}
                            cues={displayCues}
                            onFrame={handleFrame}
                            videoRef={videoRef}
                            baseStyle={baseStyle}
                            cueStyles={cueStyles}
                            style={{ height: sizes.previewHeight }}
                            className="shrink-0"
                        />
                        <ResizeHandle
                            orientation="horizontal"
                            label={t('resize.preview')}
                            onDelta={(delta) =>
                                setSizes((current) => ({
                                    ...current,
                                    previewHeight: clamp(current.previewHeight + delta, 160, 720),
                                }))
                            }
                        />
                        <TimelinePanel
                            segments={doc.timeline.segments}
                            cues={displayCues}
                            fps={MOCK_FPS}
                            durationFrames={totalFrames(doc.timeline)}
                            currentTime={currentTime}
                            selection={selection}
                            zoom={zoom}
                            onZoom={setZoom}
                            tool={tool}
                            snap={snap}
                            onSnap={setSnap}
                            frameGrid={frameGrid}
                            onFrameGrid={setFrameGrid}
                            onSelect={setSelection}
                            onSeek={setCurrentTime}
                            onTrim={handleTrim}
                            onReorder={handleReorder}
                            onDragEnd={handleDragEnd}
                            onCueTimes={handleSetTiming}
                            className="min-h-0 flex-1"
                        />
                    </div>

                    <ResizeHandle
                        orientation="vertical"
                        label={t('resize.properties')}
                        onDelta={(delta) =>
                            setSizes((current) => ({
                                ...current,
                                propertiesWidth: clamp(current.propertiesWidth - delta, 220, 520),
                            }))
                        }
                    />
                    <PropertiesPanel
                        scope={styleScope}
                        onScopeChange={setStyleScope}
                        baseStyle={baseStyle}
                        onBaseChange={setBaseStyle}
                        cueStyle={selectedCueId === null ? undefined : cueStyles[selectedCueId]}
                        onCueChange={(next) => {
                            if (selectedCueId !== null) {
                                setCueStyles((current) => ({ ...current, [selectedCueId]: next }));
                            }
                        }}
                        segmentReadout={segmentReadout}
                        style={{ width: sizes.propertiesWidth }}
                        className="shrink-0"
                    />
                </div>
            </div>

            {showExport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
                    <div
                        role="dialog"
                        aria-label={t('export.title')}
                        className="w-full max-w-sm rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
                    >
                        <h2 className="text-sm font-medium">{t('export.title')}</h2>
                        <p className="mt-2 text-xs text-muted">{t('export.stub')}</p>
                        <button
                            type="button"
                            onClick={() => setShowExport(false)}
                            className="mt-4 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                        >
                            {t('cheatsheet.close')}
                        </button>
                    </div>
                </div>
            )}
            {showPalette && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
                    <div
                        role="dialog"
                        aria-label={t('palette.title')}
                        className="w-full max-w-sm rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
                    >
                        <h2 className="text-sm font-medium">{t('palette.title')}</h2>
                        <p className="mt-2 text-xs text-muted">{t('palette.stub')}</p>
                        <button
                            type="button"
                            onClick={() => setShowPalette(false)}
                            className="mt-4 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                        >
                            {t('cheatsheet.close')}
                        </button>
                    </div>
                </div>
            )}
            <CheatSheet open={showCheatSheet} onClose={() => setShowCheatSheet(false)} />
        </>
    );
}
