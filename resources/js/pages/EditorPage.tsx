import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

import { CheatSheet } from '../components/CheatSheet';
import { FirstRunHint } from '../components/FirstRunHint';
import { LanguageToggle } from '../components/LanguageToggle';
import { ResizeHandle } from '../components/ResizeHandle';
import { ThemeToggle } from '../components/ThemeToggle';
import { CommandPalette } from '../components/editor/CommandPalette';
import { CueListPanel, type SaveState } from '../components/editor/CueListPanel';
import { ExportDialog } from '../components/editor/ExportDialog';
import { PreviewPanel, type PlayerHandle } from '../components/editor/PreviewPanel';
import { PropertiesPanel } from '../components/editor/PropertiesPanel';
import { SaveStatus } from '../components/editor/SaveStatus';
import { SpeakersDialog } from '../components/editor/SpeakersDialog';
import { TimelineLanes } from '../components/editor/TimelineLanes';
import { TimelinePanel } from '../components/editor/TimelinePanel';
import type { TimelineMode } from '../components/editor/TimelineModeToggle';
import { TimingInspector } from '../components/editor/TimingInspector';
import { TranscribeDialog } from '../components/editor/TranscribeDialog';
import { TourOverlay } from '../components/TourOverlay';
import { useT } from '../i18n';
import { btnPrimary, btnSecondary, topbarBtnPrimary, topbarBtnSecondary, topbarIconBtn } from '../lib/buttons';
import { insertCueTiming, type InsertSide } from '../lib/cueOps';
import { handleEditorKey, type LayerEdge, type PlayerActions, type Tool } from '../lib/editorKeys';
import { dismissHint, isHintDismissed } from '../lib/hint';
import { clamp, defaultPanelSizes, readPanelSizes, savePanelSizes, type PanelSizes } from '../lib/panels';
import {
    applyThemeAll,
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
    type Speaker,
    type SubtitleDoc,
} from '../../../lib/subtitle';
import {
    acceptSpeakerSuggestions,
    applySpeakerSuggestions,
    isBusy,
    loadDetectionMode,
    saveDetectionMode,
    speakerCountNeeded,
    stepOf,
    suggestedCueIds,
    type DetectionMode,
    type DiarizeSegment,
    type DiarizeStatus,
} from '../../../lib/diarization';
import { defaultTextStyle, type CuePlacement, type CueStyle, type Position, type TextStyle } from '../../../lib/style';
import { addSpeaker, assignSpeaker, defaultSpeakers, MAX_SPEAKERS, updateSpeaker } from '../../../lib/speakers';
import { outputToSource, totalFrames } from '../../../lib/timeline';
import { loadSubtitleDoc, saveSubtitleDoc } from '../lib/subtitleApi';
import { cancelDiarize, loadDiarizeStatus, startDiarize } from '../lib/diarizeApi';
import { cuesToFrames, type ImportedCue } from '../lib/subtitleImport';
import { loadTimeline, saveTimeline } from '../lib/timelineApi';
import { loadProject } from '../lib/projectApi';
import { defaultScopeFor, nextScope, overridePositions, type StyleScope } from '../lib/styleScope';
import { clearTourStep, consumeProjectJustCreated, isTourSeen } from '../lib/tour';
import { timecode, toFrame, toSeconds, type Fps } from '../../../lib/time';
import { emptyStack, push, redo, undo, type UndoStack } from '../../../lib/undo';
import { useInterval } from '../lib/useInterval';
import { TimeoutError, withTimeout } from '../lib/withTimeout';
import type { Cue, Project, Selection } from '../types/editor';

const COALESCE_MS = 800;
const BOOT_TIMEOUT_MS = 15000;

function EditorShell({ project }: { project: Project }) {
    const t = useT();
    const [sizes, setSizes] = useState<PanelSizes>(defaultPanelSizes);
    const [selection, setSelection] = useState<Selection>({ kind: 'cue', id: 1 });
    const [showCheatSheet, setShowCheatSheet] = useState(false);
    const [showExport, setShowExport] = useState(false);
    const [showPalette, setShowPalette] = useState(false);
    const [showSpeakers, setShowSpeakers] = useState(false);
    const [flash, setFlash] = useState<string | null>(null);
    const [zoom, setZoom] = useState(0); // 0 = fit timeline to width on mount
    const [timelineMode, setTimelineMode] = useState<TimelineMode>('rows');
    const [tool, setTool] = useState<Tool>('select');
    const [showSafeArea, setShowSafeArea] = useState(false);
    const [snap, setSnap] = useState(true);
    const [frameGrid, setFrameGrid] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    // Default scope rule: a cue is selected -> 'Item ini saja', nothing -> 'Semua subtitle'.
    const [styleScope, setStyleScope] = useState<StyleScope>(() => defaultScopeFor(true));
    // Speaker targeted by the 'speaker' scope; set by the scope button or the
    // speakers dialog's "Gaya" jump, independent of the current cue selection.
    const [styleSpeakerId, setStyleSpeakerId] = useState<number | null>(null);
    const [pendingTheme, setPendingTheme] = useState<TextStyle | null>(null);
    const [showTranscribe, setShowTranscribe] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [showTour, setShowTour] = useState(false);

    const [doc, setDoc] = useState<EditorDoc>(() => createDoc(project.durationFrames));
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
    const pendingSaveRef = useRef<SubtitleDoc | null>(null);
    const saveSeqRef = useRef(0);
    const lastSavedTimelineJsonRef = useRef<string | null>(null);
    const saveTimelineSeqRef = useRef(0);
    const lastTextEditAtRef = useRef(0);
    const [saveState, setSaveState] = useState<SaveState>('idle');
    const [autoEditId, setAutoEditId] = useState<number | null>(null);
    const [docMeta, setDocMeta] = useState<{ version: number; fps: Fps } | null>(null);
    // Auto speaker detection: live run state, and the flags that keep its
    // suggestions from re-applying over work the user already reviewed.
    const [diarizeStatus, setDiarizeStatus] = useState<DiarizeStatus | null>(null);
    const [diarizeChecked, setDiarizeChecked] = useState(false);
    // Persists per project (per browser) so the transcribe dialog's auto-chain
    // sees the pick even when the speaker menu that set it isn't open.
    const [speakerMode, setSpeakerMode] = useState<DetectionMode>(() => loadDetectionMode(project.id));
    const [docLoaded, setDocLoaded] = useState(false);
    const diarizeBusyRef = useRef(false);
    const diarizeForceRef = useRef(false);
    const diarizeAppliedRef = useRef(false);

    const { fps } = project;
    const overlapIds = useMemo(() => new Set(overlaps(doc).flat()), [doc]);
    const suggestedCount = useMemo(() => suggestedCueIds(doc.cues).length, [doc]);
    // Per-cue overrides live on the document so autosave carries them.
    const cueStyles = useMemo(() => {
        const map: Record<number, CueStyle> = {};
        for (const cue of doc.cues) if (cue.style) map[cue.id] = cue.style;
        return map;
    }, [doc]);

    const displayCues: Cue[] = useMemo(
        () =>
            doc.cues.map((cue) => ({
                id: cue.id,
                start: toSeconds(fps, cue.startFrame),
                end: toSeconds(fps, cue.endFrame),
                text: cue.text,
                speakerId: cue.speakerId,
                placement: cue.placement,
            })),
        [doc, fps],
    );

    const selectedCueId = selection?.kind === 'cue' ? selection.id : null;

    // Scope default follows selection presence; an explicit pick survives cue-to-cue moves.
    const hadCueSelectionRef = useRef(selectedCueId !== null);
    useEffect(() => {
        const hasCueSelection = selectedCueId !== null;
        setStyleScope((current) => nextScope(current, hadCueSelectionRef.current, hasCueSelection));
        hadCueSelectionRef.current = hasCueSelection;
    }, [selectedCueId]);

    const overriddenPositions = useMemo(() => overridePositions(doc.cues), [doc]);

    const segmentReadout = useMemo(() => {
        if (selection?.kind !== 'segment') return undefined;
        const segment = doc.timeline.segments.find((candidate) => candidate.id === selection.id);
        if (!segment) return undefined;
        const range = outputRangeOf(doc.timeline, segment.id);
        return {
            sourceIn: timecode(fps, segment.sourceIn),
            sourceOut: timecode(fps, segment.sourceOut),
            duration: timecode(fps, segment.sourceOut - segment.sourceIn),
            outputRange: `${timecode(fps, range.start)} – ${timecode(fps, range.end)}`,
        };
    }, [selection, doc, fps]);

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
            speakers: before.speakers,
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

    // Insert-before/after: adjacent timing, base style (no override), then
    // select + focus the new text field so typing starts immediately.
    // `targetId` is the cue to insert next to (context menu passes the
    // right-clicked cue); defaults to the current selection.
    const handleInsertCue = (side: InsertSide, targetId: number | null = selectedCueId) => {
        const playhead = playheadFrameNow();
        const id = applyCueOp('insert cue', (draft) => {
            const { startFrame, endFrame } = insertCueTiming(draft.cues, side, targetId, playhead);
            return addCue(draft, startFrame, endFrame, '');
        });
        if (id !== undefined) {
            setSelection({ kind: 'cue', id });
            setAutoEditId(id);
        }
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

    const handleClearCueStyle = (id: number) =>
        applyCueOp('clear cue style', (draft) => setStyle(draft, id, undefined));

    // Theme applies: 'Item ini saja' merges into the selected cue's override;
    // 'Pembicara ini' merges into the targeted speaker's theme; 'Semua subtitle'
    // wipes per-cue work, so it goes through the confirm dialog.
    const handleApplyTheme = (theme: TextStyle) => {
        if (styleScope === 'cue' && selectedCueId !== null) {
            const id = selectedCueId;
            applyCueOp('apply style to cue', (draft) => {
                const cue = cueById(draft, id);
                if (!cue) throw new Error(`cue ${id} not found`);
                setStyle(draft, id, { ...cue.style, ...theme });
            });
            return;
        }
        if (styleScope === 'speaker' && styleSpeakerId !== null) {
            const before = docRef.current;
            const speakers = before.speakers ?? [];
            const speaker = speakers.find((candidate) => candidate.id === styleSpeakerId);
            if (speaker) {
                applyOp('apply style to speaker', {
                    ...before,
                    speakers: updateSpeaker(speakers, styleSpeakerId, { theme: { ...speaker.theme, ...theme } }),
                });
            }
            return;
        }
        setPendingTheme(theme);
    };

    // Scope button / SpeakersDialog "Gaya" jump: target this speaker's theme.
    const handleEditSpeakerStyle = (speakerId: number) => {
        setStyleSpeakerId(speakerId);
        setStyleScope('speaker');
    };

    const handleSpeakerThemeChange = (next: CueStyle) => {
        if (styleSpeakerId === null) return;
        applyOp('set speaker theme', {
            ...docRef.current,
            speakers: updateSpeaker(docRef.current.speakers ?? [], styleSpeakerId, { theme: next }),
        });
    };

    const confirmThemeAll = () => {
        if (!pendingTheme) return;
        applyOp('apply theme to all', applyThemeAll(docRef.current, pendingTheme));
        setPendingTheme(null);
    };

    const handleSplitCue = (id: number) => {
        const at = toFrame(fps, currentTimeRef.current);
        applyCueOp('split cue', (draft) => splitCue(draft, id, at));
    };

    const handleMergeCue = (id: number) => applyCueOp('merge cue', (draft) => mergeWithNext(draft, id));

    const handleShiftAll = (delta: number) => applyCueOp('shift cues', (draft) => shiftAll(draft, delta));

    // Transcript accepted from the auto-subtitle review: one undo entry, already saved.
    // `chainDiarize` (from TranscribeDialog's mode x completion matrix) fires
    // the chained auto speaker detection; the dialog stays open through that
    // run and closes itself (see TranscribeDialog).
    const handleAcceptTranscript = (accepted: SubtitleDoc, chainDiarize: boolean) => {
        const before = docRef.current;
        const next: EditorDoc = { ...before, cues: accepted.cues.map((cue) => ({ ...cue })) };
        setHistory((stack) => push(stack, { label: 'accept transcript', before, after: next }));
        setDocMeta({ version: accepted.version, fps: accepted.fps });
        lastSavedJsonRef.current = JSON.stringify(toJson(accepted));
        setDoc(next);
        if (chainDiarize) handleRunAuto(false);
    };

    // Subtitle files (.srt/.ass/.prproj) replace the document cues wholesale:
    // a subtitle file is a whole track, so append-at-playhead would only build
    // overlapping cues. One undo entry like the transcript accept.
    const handleImportCues = (imported: ImportedCue[]) => {
        applyCueOp('import subtitles', (draft) => {
            draft.cues = cuesToFrames(imported, fps).map((cue, index) => ({ id: index + 1, ...cue }));
            draft.nextId = imported.length + 1;
        });
    };

    const handleSetSpeaker = (id: number, speakerId: number | undefined) =>
        applyCueOp('set cue speaker', (draft) => {
            draft.cues = assignSpeaker(draft.cues, [id], speakerId);
        });

    // Timeline row drag: a vertical move reassigns the speaker, a horizontal
    // move retimes, and a diagonal move does both as one undo entry. Only
    // touch the field that actually changed — reassigning on every drop would
    // clear a cue's pending suggestion badge even on a plain retime.
    const handleCueRowMove = (id: number, startFrame: number, endFrame: number, speakerId: number | undefined) =>
        applyCueOp('move cue', (draft) => {
            const cue = cueById(draft, id);
            if (!cue) throw new Error(`cue ${id} not found`);
            if (startFrame !== cue.startFrame || endFrame !== cue.endFrame) setTiming(draft, id, startFrame, endFrame);
            if (speakerId !== cue.speakerId) draft.cues = assignSpeaker(draft.cues, [id], speakerId);
        });

    const handleSetPlacement = (id: number, placement: CuePlacement) =>
        applyCueOp('set cue placement', (draft) => {
            draft.cues = draft.cues.map((cue) => (cue.id === id ? { ...cue, placement } : cue));
        });

    // Preview drag commit: routes through whatever scope is currently active,
    // same base/cue/speaker targets PropertiesPanel's own patch() writes to.
    const handleSetPosition = (cueId: number, position: Position) => {
        if (styleScope === 'speaker') {
            if (styleSpeakerId === null) return;
            const speaker = (docRef.current.speakers ?? []).find((candidate) => candidate.id === styleSpeakerId);
            if (speaker) handleSpeakerThemeChange({ ...speaker.theme, position });
            return;
        }
        if (styleScope === 'base') {
            applyOp('set position', { ...docRef.current, baseStyle: { ...docRef.current.baseStyle, position } });
            return;
        }
        applyCueOp('set cue position', (draft) => setStyle(draft, cueId, { ...cueStyles[cueId], position }));
    };

    // Corner-handle resize commit: same scope routing as handleSetPosition.
    const handleSetScale = (cueId: number, scale: number) => {
        if (styleScope === 'speaker') {
            if (styleSpeakerId === null) return;
            const speaker = (docRef.current.speakers ?? []).find((candidate) => candidate.id === styleSpeakerId);
            if (speaker) handleSpeakerThemeChange({ ...speaker.theme, scale });
            return;
        }
        if (styleScope === 'base') {
            applyOp('set scale', { ...docRef.current, baseStyle: { ...docRef.current.baseStyle, scale } });
            return;
        }
        applyCueOp('set cue scale', (draft) => setStyle(draft, cueId, { ...cueStyles[cueId], scale }));
    };

    const handleSpeakersChange = (speakers: Speaker[]) => applyOp('update speakers', { ...docRef.current, speakers });

    const handleAvatarPositionCommit = (speakerId: number, position: Position) => {
        const speakers = (docRef.current.speakers ?? []).map((speaker) =>
            speaker.id === speakerId ? { ...speaker, avatarPosition: position } : speaker,
        );
        applyOp('set avatar position', { ...docRef.current, speakers });
    };

    const handleAssignCue = (speakerId: number | undefined) => {
        if (selectedCueId !== null) handleSetSpeaker(selectedCueId, speakerId);
    };

    const handleAssignAll = (speakerId: number | undefined) =>
        applyCueOp('bulk assign speaker', (draft) => {
            draft.cues = assignSpeaker(
                draft.cues,
                draft.cues.map((cue) => cue.id),
                speakerId,
            );
        });

    // Alt+S: none -> A -> B -> ... -> none.
    const cycleSpeaker = () => {
        if (selectedCueId === null) return;
        const cue = cueById(docRef.current, selectedCueId);
        const order: Array<number | undefined> = [undefined, ...(docRef.current.speakers ?? []).map((s) => s.id)];
        const index = order.findIndex((id) => id === cue?.speakerId);
        handleSetSpeaker(selectedCueId, order[(index + 1) % order.length]);
    };

    // Auto speaker detection: labels land as suggestions on the cues; manual
    // labels are never overwritten without the 'paksa ulang' checkbox.
    const handleApplySuggestions = (segments: DiarizeSegment[], force: boolean) => {
        const before = docRef.current;
        let speakers = before.speakers ?? [];
        const needed = speakerCountNeeded(segments);
        while (speakers.length < needed && speakers.length < MAX_SPEAKERS) {
            speakers = addSpeaker(speakers);
        }
        const cues = applySpeakerSuggestions(before.cues, segments, fps, speakers, { force });
        applyOp('apply speaker suggestions', { ...before, speakers, cues });
        try {
            window.localStorage.setItem(`subyourvid.diarize-applied.${project.id}`, JSON.stringify(segments));
        } catch {
            // storage unavailable: suggestions only fill unlabeled cues, so a reapply stays safe
        }
    };

    const handleSpeakerModeChange = (mode: DetectionMode) => {
        setSpeakerMode(mode);
        saveDetectionMode(project.id, mode);
    };

    const handleRunAuto = (force: boolean) => {
        diarizeForceRef.current = force;
        diarizeBusyRef.current = true;
        setDiarizeStatus({ state: 'queued', progress: 0 });
        startDiarize(project.id).catch(() => {
            diarizeBusyRef.current = false;
            setDiarizeStatus({ state: 'error', progress: 100 });
        });
    };

    const handleCancelAuto = () => {
        void cancelDiarize(project.id)
            .then(() => loadDiarizeStatus(project.id))
            .then((status) => setDiarizeStatus(status))
            .catch(() => {
                // the next poll tick reports the real state anyway
            });
    };

    const handleAcceptSuggestions = () =>
        applyCueOp('accept speaker suggestions', (draft) => {
            draft.cues = acceptSpeakerSuggestions(draft.cues);
        });

    // Poll tick: a finished run lands its labels as suggestions (with the
    // force choice the user picked when starting it).
    const refreshDiag = async () => {
        try {
            const status = await loadDiarizeStatus(project.id);
            const wasBusy = diarizeBusyRef.current;
            if (status && !isBusy(stepOf(status))) diarizeBusyRef.current = false;
            setDiarizeStatus(status);
            if (status && status.state === 'done' && wasBusy) {
                diarizeAppliedRef.current = true;
                const segments = status.segments ?? [];
                if (segments.length > 0) handleApplySuggestions(segments, diarizeForceRef.current);
            }
        } catch {
            // transient poll failure: the next tick retries
        }
    };

    const handleFrame = useCallback(
        // Playhead state is always frame-quantized so preview and timeline agree.
        (frame: number) => setCurrentTime(toSeconds(fps, frame)),
        [fps],
    );

    // Timeline scrub: seek the preview to the same integer frame the playhead
    // line shows, so the displayed frame matches the line exactly.
    const handleSeek = useCallback(
        (seconds: number) => {
            const frame = Math.min(Math.max(0, toFrame(fps, seconds)), Math.max(0, project.durationFrames - 1));
            playerRef.current?.seekToFrame(frame);
            setCurrentTime(toSeconds(fps, frame));
        },
        [fps, project.durationFrames],
    );

    useEffect(() => {
        setSizes(readPanelSizes());
    }, []);

    // First-run quick-start strip; dismissed state persists per browser.
    useEffect(() => {
        setShowHint(!isHintDismissed());
    }, []);

    // Guided tour auto-starts once, the first time a project lands here
    // straight from the dashboard's upload flow.
    useEffect(() => {
        if (consumeProjectJustCreated() && !isTourSeen()) setShowTour(true);
    }, []);

    useEffect(() => {
        // Skip the mount write so stored sizes are never clobbered before load.
        if (sizes !== defaultPanelSizes) savePanelSizes(sizes);
    }, [sizes]);

    useEffect(() => {
        if (!showCheatSheet && !showExport && !showPalette && !showSpeakers && pendingTheme === null) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setShowCheatSheet(false);
                setShowExport(false);
                setShowPalette(false);
                setShowSpeakers(false);
                setPendingTheme(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showCheatSheet, showExport, showPalette, showSpeakers, pendingTheme]);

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
                    speakers: docRef.current.speakers,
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
                insertCue: handleInsertCue,
                splitSelected: handleSplitSelected,
                deleteSelected: handleDeleteSelected,
                trimSelected: handleTrimSelected,
                moveSelected: handleMoveSelected,
                cycleSpeaker,
                openSpeakers: () => setShowSpeakers(true),
            });
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    // Load the real subtitle document once; the server re-validates on save.
    useEffect(() => {
        let cancelled = false;
        loadSubtitleDoc(project.id)
            .then((loaded) => {
                if (cancelled) return;
                const loadedBase = loaded.baseStyle ?? defaultTextStyle();
                lastSavedJsonRef.current = JSON.stringify(toJson({ ...loaded, baseStyle: loadedBase }));
                setDocMeta({ version: loaded.version, fps: loaded.fps });
                setDoc((current) => ({
                    ...current,
                    cues: loaded.cues,
                    baseStyle: loadedBase,
                    speakers: loaded.speakers,
                }));
                setSaveState('idle');
                setDocLoaded(true);
            })
            .catch(() => {
                if (!cancelled) setSaveState('error');
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // One-shot auto-detect status check: re-attach to a live run, or pick up a
    // result that finished while the page was away.
    useEffect(() => {
        let cancelled = false;
        loadDiarizeStatus(project.id)
            .then((status) => {
                if (cancelled) return;
                if (status && isBusy(stepOf(status))) diarizeBusyRef.current = true;
                setDiarizeStatus(status);
                setDiarizeChecked(true);
            })
            .catch(() => {
                if (!cancelled) setDiarizeChecked(true);
            });
        return () => {
            cancelled = true;
        };
    }, [project.id]);

    // Poll the auto-detect run while queued/running; progress and the finished
    // result land without a reload.
    useInterval(() => void refreshDiag(), diarizeStatus && isBusy(stepOf(diarizeStatus)) ? 1500 : null);

    // A done run this page never saw lands as suggestions exactly once per
    // result: the hash gate keeps reloads from resurrecting rejected labels.
    useEffect(() => {
        if (!docLoaded || !diarizeChecked || diarizeAppliedRef.current || diarizeBusyRef.current) return;
        const status = diarizeStatus;
        if (!status || status.state !== 'done' || !status.segments?.length) return;
        diarizeAppliedRef.current = true;
        try {
            const key = `subyourvid.diarize-applied.${project.id}`;
            if (window.localStorage.getItem(key) === JSON.stringify(status.segments)) return;
        } catch {
            // storage unavailable: suggestions only fill unlabeled cues, so a reapply stays safe
        }
        handleApplySuggestions(status.segments, false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [docLoaded, diarizeChecked, diarizeStatus, project.id]);

    // Debounced autosave: 800ms after the last change the whole doc goes up.
    useEffect(() => {
        if (lastSavedJsonRef.current === null) return; // never clobber a doc we didn't load
        const draft: SubtitleDoc = {
            version: docMeta?.version ?? DOCUMENT_VERSION,
            fps,
            baseStyle: doc.baseStyle,
            speakers: doc.speakers,
            cues: doc.cues,
            nextId: nextIdRef.current,
        };
        const payload = JSON.stringify(toJson(draft));
        if (payload === lastSavedJsonRef.current) {
            pendingSaveRef.current = null;
            return;
        }
        pendingSaveRef.current = draft;
        const seq = ++saveSeqRef.current;
        setSaveState('saving');
        const timer = window.setTimeout(() => {
            saveSubtitleDoc(project.id, draft)
                .then(() => {
                    if (seq === saveSeqRef.current) {
                        lastSavedJsonRef.current = payload;
                        pendingSaveRef.current = null;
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

    // A reload/close inside the debounce window must not lose edits: flush the
    // pending draft on pagehide (the PUT is keepalive, so it survives unload).
    useEffect(() => {
        const flushPendingSave = () => {
            const pending = pendingSaveRef.current;
            if (!pending) return;
            pendingSaveRef.current = null;
            saveSubtitleDoc(project.id, pending).catch(() => {
                // page is going away: nothing meaningful to report
            });
        };
        window.addEventListener('pagehide', flushPendingSave);
        return () => window.removeEventListener('pagehide', flushPendingSave);
    }, [project.id]);

    // Load the saved cut list once; the server re-validates on save.
    useEffect(() => {
        let cancelled = false;
        loadTimeline(project.id)
            .then((loaded) => {
                if (cancelled) return;
                lastSavedTimelineJsonRef.current = JSON.stringify(loaded.segments);
                setDoc((current) => ({ ...current, timeline: loaded }));
            })
            .catch(() => {
                // keep the default timeline and never PUT one we didn't load
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Debounced cut-list autosave: 800ms after the last segment op the whole
    // timeline goes up, mirroring the subtitle doc save.
    useEffect(() => {
        if (lastSavedTimelineJsonRef.current === null) return; // never clobber a timeline we didn't load
        const payload = JSON.stringify(doc.timeline.segments);
        if (payload === lastSavedTimelineJsonRef.current) return;
        const seq = ++saveTimelineSeqRef.current;
        setSaveState('saving');
        const timer = window.setTimeout(() => {
            saveTimeline(project.id, doc.timeline)
                .then(() => {
                    if (seq === saveTimelineSeqRef.current) {
                        lastSavedTimelineJsonRef.current = payload;
                        setSaveState('saved');
                    }
                })
                .catch(() => {
                    if (seq === saveTimelineSeqRef.current) setSaveState('error');
                });
        }, 800);
        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [doc]);

    // Failed save chip action: re-PUT the current draft immediately.
    // Never clobber a doc that failed to load (same guard as the autosave).
    const retrySave = () => {
        if (lastSavedJsonRef.current === null) return;
        const draft: SubtitleDoc = {
            version: docMeta?.version ?? DOCUMENT_VERSION,
            fps,
            baseStyle: docRef.current.baseStyle,
            speakers: docRef.current.speakers,
            cues: docRef.current.cues,
            nextId: nextIdRef.current,
        };
        const payload = JSON.stringify(toJson(draft));
        const seq = ++saveSeqRef.current;
        setSaveState('saving');
        saveSubtitleDoc(project.id, draft)
            .then(() => {
                if (seq === saveSeqRef.current) {
                    lastSavedJsonRef.current = payload;
                    pendingSaveRef.current = null;
                    setSaveState('saved');
                }
            })
            .catch(() => {
                if (seq === saveSeqRef.current) setSaveState('error');
            });
    };

    return (
        <>
            <Head title={project.name} />

            <div className="flex h-screen flex-col overflow-hidden bg-surface text-ink">
                <header className="flex min-h-11 flex-wrap items-center gap-2 border-b border-subtle bg-panel px-3 py-1.5">
                    <Link
                        href="/dashboard"
                        data-tour="project-home"
                        aria-label={t('editor.backAria')}
                        className={topbarIconBtn}
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10 3.5L5.5 8l4.5 4.5" />
                        </svg>
                    </Link>
                    <nav
                        aria-label={t('editor.breadcrumbAria')}
                        className="flex min-w-0 items-center gap-1.5 text-[13px]"
                    >
                        <Link href="/dashboard" className="text-secondary no-underline hover:text-ink">
                            {t('editor.breadcrumbHome')}
                        </Link>
                        <span className="text-muted">/</span>
                        <span className="truncate font-medium">{project.name}</span>
                    </nav>
                    <SaveStatus state={saveState} onRetry={retrySave} />
                    {flash && <span className="text-xs text-accent">{flash}</span>}
                    <span className="flex-1" />
                    <button
                        type="button"
                        aria-label={t('palette.cmd.undo')}
                        onClick={applyUndo}
                        disabled={history.past.length === 0}
                        className={topbarIconBtn}
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M5.5 3.5L2.5 6.5l3 3M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        aria-label={t('palette.cmd.redo')}
                        onClick={applyRedo}
                        disabled={history.future.length === 0}
                        className={topbarIconBtn}
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M10.5 3.5l3 3-3 3M13.5 6.5H6a3.5 3.5 0 0 0 0 7h3" />
                        </svg>
                    </button>
                    <span className="h-5 w-px bg-line" />
                    <button
                        type="button"
                        data-speakers-open
                        onClick={() => {
                            // Opening the menu enables the feature with the default roster.
                            if (!docRef.current.speakers) handleSpeakersChange(defaultSpeakers());
                            setShowSpeakers(true);
                        }}
                        className={topbarBtnSecondary}
                    >
                        {t('speakers.title')}
                    </button>
                    <button
                        type="button"
                        data-tour="auto-subtitle"
                        onClick={() => setShowTranscribe(true)}
                        className={topbarBtnSecondary}
                    >
                        {t('editor.autoSubtitle')}
                    </button>
                    <button
                        type="button"
                        data-tour="export"
                        onClick={() => setShowExport(true)}
                        className={topbarBtnPrimary}
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10" />
                        </svg>
                        {t('export.title')}
                    </button>
                    <span className="h-5 w-px bg-line" />
                    <button
                        type="button"
                        data-tour="shortcuts"
                        aria-label={t('editor.shortcuts')}
                        onClick={() => setShowCheatSheet(true)}
                        className={topbarIconBtn}
                    >
                        <span aria-hidden="true">?</span>
                    </button>
                    <LanguageToggle />
                    <ThemeToggle />
                </header>

                {showHint && (
                    <FirstRunHint
                        onDismiss={() => {
                            dismissHint();
                            setShowHint(false);
                        }}
                    />
                )}

                <div className="flex min-h-0 flex-1 overflow-hidden p-1">
                    <div
                        data-tour="cue-list"
                        className="flex shrink-0 flex-col gap-1"
                        style={{ width: sizes.cueWidth }}
                    >
                        <CueListPanel
                            cues={doc.cues}
                            speakers={doc.speakers ?? []}
                            speakerMode={speakerMode}
                            fps={fps}
                            playheadFrame={toFrame(fps, currentTime)}
                            selectedCueId={selectedCueId}
                            activeCueId={cueAt(doc, toFrame(fps, currentTime))?.id ?? null}
                            overlapIds={overlapIds}
                            cueStyles={cueStyles}
                            saveState={saveState}
                            onRetrySave={retrySave}
                            onSelect={selectCue}
                            onEditText={handleEditText}
                            onAdd={handleAddCue}
                            onClearStyle={handleClearCueStyle}
                            onInsertBefore={(id) => handleInsertCue('before', id)}
                            onInsertAfter={(id) => handleInsertCue('after', id)}
                            autoEditId={autoEditId}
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
                            project={project}
                            cues={displayCues}
                            onFrame={handleFrame}
                            videoRef={videoRef}
                            baseStyle={doc.baseStyle}
                            cueStyles={cueStyles}
                            speakers={doc.speakers}
                            onCueSelect={selectCue}
                            onCuePositionCommit={handleSetPosition}
                            selectedCueId={selectedCueId ?? undefined}
                            onCueScaleCommit={handleSetScale}
                            onAvatarPositionCommit={handleAvatarPositionCommit}
                            showSafeArea={showSafeArea}
                            onToggleSafeArea={() => setShowSafeArea((current) => !current)}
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
                        {timelineMode === 'lanes' ? (
                            <TimelineLanes
                                projectId={project.id}
                                segments={doc.timeline.segments}
                                cues={displayCues}
                                speakers={doc.speakers ?? []}
                                fps={fps}
                                durationFrames={totalFrames(doc.timeline)}
                                currentTime={currentTime}
                                selection={selection}
                                mode={timelineMode}
                                onModeChange={setTimelineMode}
                                zoom={zoom}
                                onZoom={setZoom}
                                tool={tool}
                                snap={snap}
                                onSnap={setSnap}
                                frameGrid={frameGrid}
                                onFrameGrid={setFrameGrid}
                                onSelect={setSelection}
                                onSeek={handleSeek}
                                onTrim={handleTrim}
                                onReorder={handleReorder}
                                onDragEnd={handleDragEnd}
                                onCueTimes={handleSetTiming}
                                onCueMove={handleCueRowMove}
                                onInsertCue={handleInsertCue}
                                onAddCue={handleAddCue}
                                onDuplicate={handleDuplicateCue}
                                onDelete={handleDeleteCue}
                                cueStyles={cueStyles}
                                className="min-h-0 flex-1"
                            />
                        ) : (
                            <TimelinePanel
                                segments={doc.timeline.segments}
                                cues={displayCues}
                                speakers={doc.speakers ?? []}
                                fps={fps}
                                durationFrames={totalFrames(doc.timeline)}
                                currentTime={currentTime}
                                selection={selection}
                                mode={timelineMode}
                                onModeChange={setTimelineMode}
                                zoom={zoom}
                                onZoom={setZoom}
                                tool={tool}
                                onToolChange={setTool}
                                onSplitAtPlayhead={handleSplitSelected}
                                snap={snap}
                                onSnap={setSnap}
                                frameGrid={frameGrid}
                                onFrameGrid={setFrameGrid}
                                onSelect={setSelection}
                                onSeek={handleSeek}
                                onTrim={handleTrim}
                                onReorder={handleReorder}
                                onDragEnd={handleDragEnd}
                                onCueTimes={handleSetTiming}
                                onCueMove={handleCueRowMove}
                                onInsertCue={handleInsertCue}
                                onAddCue={handleAddCue}
                                onDuplicate={handleDuplicateCue}
                                onDelete={handleDeleteCue}
                                cueStyles={cueStyles}
                                className="min-h-0 flex-1"
                            />
                        )}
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
                        baseStyle={doc.baseStyle}
                        onBaseChange={(baseStyle) => applyOp('set base style', { ...docRef.current, baseStyle })}
                        cueStyle={selectedCueId === null ? undefined : cueStyles[selectedCueId]}
                        onCueChange={(next) => {
                            if (selectedCueId !== null) {
                                applyCueOp('set cue style', (draft) => setStyle(draft, selectedCueId, next));
                            }
                        }}
                        onApplyTheme={handleApplyTheme}
                        onImportCues={handleImportCues}
                        speakers={doc.speakers ?? []}
                        selectedCue={selectedCueId === null ? undefined : cueById(doc, selectedCueId)}
                        onCueSpeaker={(speakerId) =>
                            selectedCueId !== null && handleSetSpeaker(selectedCueId, speakerId)
                        }
                        onCuePlacement={(placement) =>
                            selectedCueId !== null && handleSetPlacement(selectedCueId, placement)
                        }
                        editingSpeakerId={styleSpeakerId}
                        onEditSpeaker={handleEditSpeakerStyle}
                        onSpeakerThemeChange={handleSpeakerThemeChange}
                        segmentReadout={segmentReadout}
                        canvasWidth={project.width}
                        canvasHeight={project.height}
                        style={{ width: sizes.propertiesWidth }}
                        className="shrink-0"
                    />
                </div>
            </div>

            {showTranscribe && (
                <TranscribeDialog
                    projectId={project.id}
                    onClose={() => setShowTranscribe(false)}
                    onAccept={handleAcceptTranscript}
                    speakerMode={speakerMode}
                    diarizeStatus={diarizeStatus}
                />
            )}
            {showExport && (
                <ExportDialog
                    projectId={project.id}
                    projectName={project.name}
                    durationLabel={timecode(fps, project.durationFrames)}
                    cueCount={doc.cues.length}
                    sourceWidth={project.width}
                    sourceHeight={project.height}
                    durationSeconds={toSeconds(fps, project.durationFrames)}
                    sourceFps={fps.numerator / fps.denominator}
                    onClose={() => setShowExport(false)}
                />
            )}
            {showSpeakers && (
                <SpeakersDialog
                    projectId={project.id}
                    speakers={doc.speakers ?? defaultSpeakers()}
                    onChange={handleSpeakersChange}
                    onAssignCue={handleAssignCue}
                    onAssignAll={handleAssignAll}
                    selectedCueId={selectedCueId}
                    onClose={() => setShowSpeakers(false)}
                    onEditStyle={(speakerId) => {
                        handleEditSpeakerStyle(speakerId);
                        setShowSpeakers(false);
                    }}
                    mode={speakerMode}
                    onModeChange={handleSpeakerModeChange}
                    diarizeStatus={diarizeStatus}
                    suggestedCount={suggestedCount}
                    onRunAuto={handleRunAuto}
                    onCancelAuto={handleCancelAuto}
                    onAcceptAll={handleAcceptSuggestions}
                />
            )}
            {showPalette && (
                <CommandPalette
                    onClose={() => setShowPalette(false)}
                    commands={[
                        { id: 'undo', label: t('palette.cmd.undo'), run: applyUndo },
                        { id: 'redo', label: t('palette.cmd.redo'), run: applyRedo },
                        { id: 'export', label: t('palette.cmd.export'), run: () => setShowExport(true) },
                        { id: 'transcribe', label: t('palette.cmd.transcribe'), run: () => setShowTranscribe(true) },
                        { id: 'speakers', label: t('palette.cmd.speakers'), run: () => setShowSpeakers(true) },
                        {
                            id: 'templates',
                            label: t('palette.cmd.templates'),
                            run: () => {
                                const section =
                                    document.querySelector<HTMLDetailsElement>('[data-section="templates"]');
                                section?.scrollIntoView({ block: 'center' });
                                if (section) section.open = true;
                            },
                        },
                        {
                            id: 'import',
                            label: t('palette.cmd.import'),
                            run: () => {
                                const section =
                                    document.querySelector<HTMLDetailsElement>('[data-section="templates"]');
                                if (section) section.open = true;
                                document.querySelector<HTMLButtonElement>('[data-template-import-button]')?.click();
                            },
                        },
                        {
                            id: 'theme',
                            label: t('palette.cmd.theme'),
                            // Dispatch the real shortcut rather than duplicating ThemeToggle's cycle logic,
                            // so its displayed label stays in sync.
                            run: () =>
                                window.dispatchEvent(
                                    new KeyboardEvent('keydown', { key: 'L', ctrlKey: true, shiftKey: true }),
                                ),
                        },
                        { id: 'shortcuts', label: t('palette.cmd.shortcuts'), run: () => setShowCheatSheet(true) },
                    ]}
                />
            )}
            {pendingTheme && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6">
                    <div
                        role="dialog"
                        aria-label={t('confirm.themeAll.title')}
                        data-confirm-apply-all
                        className="w-full max-w-sm rounded-md border border-danger/60 bg-panel p-6 text-ink shadow-e2"
                    >
                        <h2 className="text-sm font-semibold text-danger">{t('confirm.themeAll.title')}</h2>
                        <p data-confirm-affected className="mt-2 text-xs text-muted">
                            {t('confirm.themeAll.affected', { count: doc.cues.length })}
                        </p>
                        <p className="mt-2 rounded-sm border border-danger/40 bg-danger/10 px-2 py-1.5 text-xs text-danger">
                            {t('confirm.themeAll.warning')}
                        </p>
                        <p data-confirm-overrides className="mt-2 text-xs text-muted">
                            {t('confirm.themeAll.overrides', { count: overriddenPositions.length })}
                            {overriddenPositions.length > 0 && (
                                <span className="ml-1 text-ink">
                                    #{overriddenPositions.slice(0, 8).join(', #')}
                                    {overriddenPositions.length > 8 ? ' …' : ''}
                                </span>
                            )}
                        </p>
                        <div className="mt-4 flex gap-2">
                            <button
                                type="button"
                                autoFocus
                                data-confirm-cancel
                                onClick={() => setPendingTheme(null)}
                                className={btnPrimary}
                            >
                                {t('confirm.themeAll.cancel')}
                            </button>
                            <button
                                type="button"
                                data-confirm-apply
                                onClick={confirmThemeAll}
                                className="rounded-sm border border-danger/60 px-3 py-1.5 text-xs text-danger hover:bg-danger/10"
                            >
                                {t('confirm.themeAll.confirm')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <CheatSheet
                open={showCheatSheet}
                onClose={() => setShowCheatSheet(false)}
                onStartTour={() => {
                    setShowCheatSheet(false);
                    clearTourStep();
                    setShowTour(true);
                }}
            />
            {showTour && <TourOverlay onClose={() => setShowTour(false)} />}
        </>
    );
}

export default function EditorPage() {
    const t = useT();
    const [project, setProject] = useState<Project | null>(null);
    const [missing, setMissing] = useState(false);
    const [timedOut, setTimedOut] = useState(false);
    const [attempt, setAttempt] = useState(0);
    // The upload flow navigates here with ?project=<id>.
    const projectId = Number(new URLSearchParams(usePage().url.split('?')[1] ?? '').get('project'));

    // A hung fetch leaves the skeleton pulsing forever (F-15): fall back to a
    // retryable error after BOOT_TIMEOUT_MS instead of waiting indefinitely.
    useEffect(() => {
        if (!Number.isInteger(projectId) || projectId <= 0) {
            setMissing(true);
            return;
        }
        let cancelled = false;
        setTimedOut(false);
        withTimeout(loadProject(projectId), BOOT_TIMEOUT_MS)
            .then((loaded) => {
                if (!cancelled) setProject(loaded);
            })
            .catch((error) => {
                if (cancelled) return;
                if (error instanceof TimeoutError) setTimedOut(true);
                else setMissing(true);
            });
        return () => {
            cancelled = true;
        };
    }, [projectId, attempt]);

    if (missing) return <EditorNotice message={t('editor.notFound')} />;
    if (timedOut) {
        return <EditorNotice message={t('editor.loadTimeout')} onRetry={() => setAttempt((current) => current + 1)} />;
    }
    if (!project) return <EditorSkeleton />;
    return <EditorShell key={project.id} project={project} />;
}

/** Boot placeholder while the project loads: header + three panel blocks. */
function EditorSkeleton() {
    const t = useT();
    return (
        <div className="flex h-screen flex-col overflow-hidden bg-surface text-ink" aria-busy>
            <div className="h-10 shrink-0 border-b border-line bg-panel" />
            <div className="flex min-h-0 flex-1 gap-1 p-1">
                <div className="h-full w-72 shrink-0 animate-pulse rounded-sm border border-line bg-panel/60" />
                <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1">
                    <p className="text-sm text-muted">{t('editor.loading')}</p>
                    <div className="h-1/2 w-full animate-pulse rounded-sm border border-line bg-panel/60" />
                    <div className="h-1/2 w-full animate-pulse rounded-sm border border-line bg-panel/60" />
                </div>
                <div className="h-full w-72 shrink-0 animate-pulse rounded-sm border border-line bg-panel/60" />
            </div>
        </div>
    );
}

export function EditorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
    const t = useT();
    return (
        <div className="flex h-screen flex-col items-center justify-center gap-3 bg-surface text-ink">
            <p className="text-sm text-muted">{message}</p>
            <div className="flex items-center gap-3">
                {onRetry && (
                    <button type="button" data-boot-retry onClick={onRetry} className={btnSecondary}>
                        {t('error.retry')}
                    </button>
                )}
                <Link href="/dashboard" className="text-xs text-muted hover:text-ink">
                    {t('editor.back')}
                </Link>
            </div>
        </div>
    );
}
