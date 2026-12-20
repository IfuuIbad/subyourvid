import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

import { useT } from '../../i18n';
import { btnToggle } from '../../lib/buttons';
import { cueMoveResult, dragFrame, type InsertSide } from '../../lib/cueOps';
import { formatTime, formatTimeShort } from '../../lib/format';
import type { Tool } from '../../lib/editorKeys';
import { asF64, timecode, timecodeMs, toFrame, toSeconds, type Fps } from '../../../../lib/time';
import { isCueStyleEmpty, type CueStyle } from '../../../../lib/style';
import { speakerRows } from '../../../../lib/speakers';
import type { Speaker } from '../../../../lib/subtitle';
import type { Edge, Segment } from '../../../../lib/timeline';
import type { Cue, Selection } from '../../types/editor';
import { ContextMenu } from './CueContextMenu';
import { TimelineModeToggle, type TimelineMode } from './TimelineModeToggle';

interface Props {
    segments: Segment[];
    cues: Cue[];
    speakers: Speaker[];
    fps: Fps;
    durationFrames: number;
    currentTime: number;
    selection: Selection;
    mode: TimelineMode;
    onModeChange: (mode: TimelineMode) => void;
    /** Pixels per second; 0 means "fit to width" on mount. */
    zoom: number;
    onZoom: (zoom: number) => void;
    tool: Tool;
    onToolChange: (tool: Tool) => void;
    /** Split the current selection (cue or segment) at the playhead. */
    onSplitAtPlayhead: () => void;
    snap: boolean;
    onSnap: (snap: boolean) => void;
    frameGrid: boolean;
    onFrameGrid: (on: boolean) => void;
    onSelect: (selection: Selection) => void;
    onSeek: (seconds: number) => void;
    onTrim: (id: number, edge: Edge, newSourceFrame: number) => void;
    onReorder: (id: number, newPos: number) => void;
    onDragEnd: () => void;
    /** Commit a cue's [startFrame, endFrame) after a trim drag. */
    onCueTimes: (id: number, startFrame: number, endFrame: number) => void;
    /** Commit a cue move: timing from the horizontal drag, speaker from the
     * row it was dropped on (undefined = dropped on 'Tanpa pembicara'). */
    onCueMove: (id: number, startFrame: number, endFrame: number, speakerId: number | undefined) => void;
    /** Right-click menu actions on cue bars / empty timeline area. */
    onInsertCue: (side: InsertSide, cueId: number) => void;
    onAddCue: () => void;
    onDuplicate: (id: number) => void;
    onDelete: (id: number) => void;
    /** Per-cue style overrides; a cue with one shows an override dot on its bar. */
    cueStyles: Record<number, CueStyle>;
    className?: string;
    style?: CSSProperties;
}

// Toolbar icon button (artifact's 24px Pilih/Split/Magnet/zoom buttons).
const toolIconBtn = (pressed: boolean): string =>
    `inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm transition-colors disabled:pointer-events-none disabled:opacity-40 ${
        pressed
            ? 'border border-accent-border bg-accent-subtle text-accent-text'
            : 'border border-transparent text-secondary hover:bg-surface-3'
    }`;

export const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600]; // candidate seconds between ruler labels
export const SNAP_PX = 8; // snapping radius in pixels
export const MIN_ZOOM = 2;
export const MAX_ZOOM = 400;
export const ZOOM_STEP = 1.5;

type DragState =
    | { mode: 'seek' }
    | { mode: 'pan'; startX: number; startScroll: number }
    | {
          mode: 'trim';
          id: number;
          edge: Edge;
          startClientX: number;
          startSource: number;
          pxPerFrame: number;
          neighborEdges: number[];
      }
    | { mode: 'reorder'; id: number; dropIndex: number }
    | {
          mode: 'cue-move';
          id: number;
          startClientX: number;
          startFrame: number;
          endFrame: number;
          pxPerFrame: number;
          neighborEdges: number[];
          /** The cue's speaker/row when the drag began. */
          originalSpeakerId: number | undefined;
          originRowId: number | null;
          /** Row currently under the pointer (starts equal to originRowId). */
          dropRowId: number | null;
      }
    | {
          mode: 'cue-trim';
          id: number;
          edge: 'in' | 'out';
          startClientX: number;
          startFrame: number;
          endFrame: number;
          pxPerFrame: number;
          neighborEdges: number[];
      };

interface CuePreview {
    id: number;
    startFrame: number;
    endFrame: number;
}

export function TimelinePanel(props: Props) {
    const {
        segments,
        cues,
        speakers,
        fps,
        durationFrames,
        currentTime,
        selection,
        mode,
        onModeChange,
        zoom,
        onZoom,
        tool,
        onToolChange,
        onSplitAtPlayhead,
        snap,
        onSnap,
        frameGrid,
        onFrameGrid,
        onSelect,
        onSeek,
        onTrim,
        onReorder,
        onDragEnd,
        onCueTimes,
        onCueMove,
        onInsertCue,
        onAddCue,
        onDuplicate,
        onDelete,
        cueStyles,
        className,
        style,
    } = props;
    const t = useT();
    const scrollRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    // Header (ruler+video track) and row labels don't scroll themselves; their
    // scroll position is mirrored from the rows area so they stay put while
    // rows scroll vertically, and stay aligned while rows scroll horizontally.
    const headerScrollRef = useRef<HTMLDivElement>(null);
    const labelScrollRef = useRef<HTMLDivElement>(null);
    const syncFromRows = () => {
        const rows = scrollRef.current;
        if (!rows) return;
        if (headerScrollRef.current) headerScrollRef.current.scrollLeft = rows.scrollLeft;
        if (labelScrollRef.current) labelScrollRef.current.scrollTop = rows.scrollTop;
    };
    const latest = useRef(props);
    latest.current = props;
    const [drag, setDrag] = useState<DragState | null>(null);
    const [cuePreview, setCuePreview] = useState<CuePreview | null>(null);
    const [dragPointer, setDragPointer] = useState<{ x: number; y: number } | null>(null);
    // Right-click menu: cue bar (cueId set) or empty timeline area (cueId null).
    const [menu, setMenu] = useState<{ x: number; y: number; cueId: number | null } | null>(null);
    // Speaker row DOM rects, for hit-testing a cue-move drag's pointer Y
    // against the row it's hovering (drag target highlight + drop decision).
    const rowTrackRefs = useRef(new Map<number | null, HTMLDivElement>());
    const rowSpeakerIdAt = (clientY: number): number | null | undefined => {
        for (const [speakerId, el] of rowTrackRefs.current) {
            const rect = el.getBoundingClientRect();
            if (clientY >= rect.top && clientY < rect.bottom) return speakerId;
        }
        return undefined;
    };

    // Scrub seeks are throttled to one per animation frame: the latest pointer
    // position wins, so the preview and the playhead line move frame-exactly.
    const seekRafRef = useRef(0);
    const pendingSeekFrameRef = useRef<number | null>(null);
    const queueSeek = (frame: number) => {
        pendingSeekFrameRef.current = frame;
        if (seekRafRef.current !== 0) return;
        seekRafRef.current = requestAnimationFrame(() => {
            seekRafRef.current = 0;
            const target = pendingSeekFrameRef.current;
            if (target !== null) {
                pendingSeekFrameRef.current = null;
                onSeek(toSeconds(latest.current.fps, target));
            }
        });
    };
    useEffect(() => () => cancelAnimationFrame(seekRafRef.current), []);

    const effectiveZoom = zoom > 0 ? zoom : 16;
    const duration = toSeconds(fps, Math.max(1, durationFrames));
    const pxPerFrame = effectiveZoom / asF64(fps);
    const pxPerSecond = effectiveZoom;
    const tickInterval = TICK_STEPS.find((step) => step * pxPerSecond >= 80) ?? TICK_STEPS[TICK_STEPS.length - 1];
    const ticks = Array.from({ length: Math.floor(duration / tickInterval) + 1 }, (_, index) => index * tickInterval);

    const outputStarts: number[] = [];
    let cursor = 0;
    for (const segment of segments) {
        outputStarts.push(cursor);
        cursor += segment.sourceOut - segment.sourceIn;
    }

    // Speaker rows (AE-layer metaphor): one row per speaker, plus an unassigned
    // row only when some cue has no speaker. No speakers = legacy single track.
    const speakerActive = speakers.length > 0;
    const rowIdOf = (cue: Cue): number | null =>
        cue.speakerId != null && speakers.some((speaker) => speaker.id === cue.speakerId) ? cue.speakerId : null;
    const rowDefs = speakerActive
        ? speakerRows(speakers, cues).map((row) => ({
              key: row.speakerId == null ? 'unassigned' : `speaker-${row.speakerId}`,
              speakerId: row.speakerId,
              label: row.speakerId == null ? t('timeline.track.unassigned') : row.name,
              color: row.color,
              cues: cues.filter((cue) => rowIdOf(cue) === row.speakerId),
          }))
        : [
              {
                  key: 'cues',
                  speakerId: null as number | null,
                  label: t('timeline.track.cues'),
                  color: undefined as string | undefined,
                  cues,
              },
          ];
    // Overlap within the same speaker row stays allowed but is flagged on the bar.
    const overlapsSameRow = (cue: Cue): boolean => {
        const rowId = rowIdOf(cue);
        return cues.some(
            (other) =>
                other.id !== cue.id && rowIdOf(other) === rowId && other.start < cue.end && cue.start < other.end,
        );
    };

    // Fit-to-width on mount when no zoom is stored yet.
    useEffect(() => {
        if (zoom > 0) return;
        const width = scrollRef.current?.clientWidth ?? 0;
        if (width > 0) onZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, width / Math.max(0.1, duration))));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Keep the playhead in view when zoom changes (keyboard zoom, slider, zoom tool).
    useEffect(() => {
        const scroller = scrollRef.current;
        if (!scroller) return;
        scroller.scrollLeft = Math.max(0, currentTime * pxPerSecond - scroller.clientWidth / 2);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [zoom]);

    const frameAtClientX = (clientX: number): number => {
        const rect = contentRef.current?.getBoundingClientRect();
        if (!rect) return 0;
        const frame = Math.round((clientX - rect.left) / pxPerFrame);
        return Math.min(Math.max(0, frame), latest.current.durationFrames);
    };

    const dropIndexAt = (clientX: number, dragId: number): number => {
        const rect = contentRef.current?.getBoundingClientRect();
        if (!rect) return 0;
        const x = clientX - rect.left;
        let index = 0;
        let start = 0;
        for (const segment of latest.current.segments) {
            const mid = (start + (segment.sourceOut - segment.sourceIn) / 2) * pxPerFrame;
            if (segment.id !== dragId && mid < x) index++;
            start += segment.sourceOut - segment.sourceIn;
        }
        return index;
    };

    useEffect(() => {
        if (!drag) return;
        const onMove = (event: PointerEvent) => {
            if (drag.mode === 'cue-move' || drag.mode === 'cue-trim' || drag.mode === 'trim') {
                setDragPointer({ x: event.clientX, y: event.clientY });
            }
            if (drag.mode === 'seek') {
                queueSeek(frameAtClientX(event.clientX));
            } else if (drag.mode === 'pan') {
                const scroller = scrollRef.current;
                if (scroller) scroller.scrollLeft = drag.startScroll - (event.clientX - drag.startX);
            } else if (drag.mode === 'trim') {
                const deltaFrames = Math.round((event.clientX - drag.startClientX) / drag.pxPerFrame);
                const snapped = dragFrame(
                    drag.startSource + deltaFrames,
                    drag.neighborEdges,
                    snapOptions(event.shiftKey, drag.pxPerFrame),
                );
                onTrim(drag.id, drag.edge, snapped);
            } else if (drag.mode === 'reorder') {
                setDrag({ ...drag, dropIndex: dropIndexAt(event.clientX, drag.id) });
            } else {
                const deltaFrames = Math.round((event.clientX - drag.startClientX) / drag.pxPerFrame);
                const length = drag.endFrame - drag.startFrame;
                const options = snapOptions(event.shiftKey, drag.pxPerFrame);
                let startFrame = drag.startFrame;
                let endFrame = drag.endFrame;
                if (drag.mode === 'cue-move') {
                    startFrame = dragFrame(drag.startFrame + deltaFrames, drag.neighborEdges, options);
                    startFrame = Math.max(0, startFrame);
                    endFrame = startFrame + length;
                    if (speakerActive) {
                        const hovered = rowSpeakerIdAt(event.clientY);
                        if (hovered !== undefined && hovered !== drag.dropRowId)
                            setDrag({ ...drag, dropRowId: hovered });
                    }
                } else if (drag.edge === 'in') {
                    startFrame = dragFrame(drag.startFrame + deltaFrames, drag.neighborEdges, options);
                    startFrame = Math.min(Math.max(0, startFrame), drag.endFrame - 1);
                } else {
                    endFrame = dragFrame(drag.endFrame + deltaFrames, drag.neighborEdges, options);
                    endFrame = Math.max(drag.startFrame + 1, endFrame);
                }
                setCuePreview({ id: drag.id, startFrame, endFrame });
            }
        };
        const onUp = () => {
            if (drag.mode === 'reorder') {
                const from = latest.current.segments.findIndex((segment) => segment.id === drag.id);
                if (from !== -1 && drag.dropIndex !== from) onReorder(drag.id, drag.dropIndex);
            }
            if (drag.mode === 'trim') onDragEnd();
            if (drag.mode === 'cue-trim') {
                setCuePreview((preview) => {
                    if (preview && (preview.startFrame !== drag.startFrame || preview.endFrame !== drag.endFrame)) {
                        onCueTimes(preview.id, preview.startFrame, preview.endFrame);
                    }
                    return null;
                });
            } else if (drag.mode === 'cue-move') {
                setCuePreview((preview) => {
                    if (preview) {
                        const result = cueMoveResult(
                            drag,
                            preview,
                            drag.originalSpeakerId,
                            drag.originRowId,
                            drag.dropRowId,
                        );
                        if (result) onCueMove(drag.id, result.startFrame, result.endFrame, result.speakerId);
                    }
                    return null;
                });
            }
            setDragPointer(null);
            setDrag(null);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        // latest/on* live in refs; the drag state is the only re-register trigger.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [drag]);

    // Snap toggle on = neighbor edges + frame grid; Shift held = free drag
    // (frame-grid rounding only). Cue times are integer frames by model.
    const snapOptions = (free: boolean, dragPxPerFrame: number) => ({
        snap: latest.current.snap,
        free,
        pxPerFrame: dragPxPerFrame,
        snapPx: SNAP_PX,
    });

    // Capture the pointer and kill default selection/scrolling so cue drags
    // never select text or nudge panels while moving.
    const beginDrag = (event: ReactPointerEvent) => {
        event.preventDefault();
        try {
            (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        } catch {
            // synthetic pointers have no capture target; window listeners still track the drag
        }
    };

    const startTrim = (event: ReactPointerEvent, segment: Segment, edge: Edge) => {
        if (tool !== 'select') return;
        event.stopPropagation();
        beginDrag(event);
        const list = latest.current.segments;
        const index = list.findIndex((candidate) => candidate.id === segment.id);
        const neighborEdges = [list[index - 1], list[index + 1]]
            .filter((candidate): candidate is Segment => Boolean(candidate))
            .flatMap((candidate) => [candidate.sourceIn, candidate.sourceOut]);
        onSelect({ kind: 'segment', id: segment.id });
        setDrag({
            mode: 'trim',
            id: segment.id,
            edge,
            startClientX: event.clientX,
            startSource: edge === 'in' ? segment.sourceIn : segment.sourceOut,
            pxPerFrame,
            neighborEdges,
        });
    };

    const startReorder = (event: ReactPointerEvent, segment: Segment) => {
        if (tool !== 'select') return;
        event.stopPropagation();
        beginDrag(event);
        onSelect({ kind: 'segment', id: segment.id });
        setDrag({
            mode: 'reorder',
            id: segment.id,
            dropIndex: segments.findIndex((candidate) => candidate.id === segment.id),
        });
    };

    const startCueDrag = (event: ReactPointerEvent, cue: Cue, edge: 'in' | 'out' | null) => {
        if (tool !== 'select') return;
        event.stopPropagation();
        beginDrag(event);
        const startFrame = toFrame(latest.current.fps, cue.start);
        const endFrame = toFrame(latest.current.fps, cue.end);
        const neighborEdges = latest.current.cues
            .filter((candidate) => candidate.id !== cue.id)
            .flatMap((candidate) => [
                toFrame(latest.current.fps, candidate.start),
                toFrame(latest.current.fps, candidate.end),
            ]);
        onSelect({ kind: 'cue', id: cue.id });
        setCuePreview({ id: cue.id, startFrame, endFrame });
        const base = { id: cue.id, startClientX: event.clientX, startFrame, endFrame, pxPerFrame, neighborEdges };
        if (edge === null) {
            const originRowId = rowIdOf(cue);
            setDrag({
                mode: 'cue-move',
                ...base,
                originalSpeakerId: cue.speakerId,
                originRowId,
                dropRowId: originRowId,
            });
        } else {
            setDrag({ mode: 'cue-trim', edge, ...base });
        }
    };

    const startSeek = (event: ReactPointerEvent) => {
        if (tool !== 'select') return;
        beginDrag(event);
        onSeek(toSeconds(fps, frameAtClientX(event.clientX)));
        setDrag({ mode: 'seek' });
    };

    const zoomAt = (clientX: number, factor: number) => {
        const scroller = scrollRef.current;
        const content = contentRef.current;
        if (!scroller || !content) return;
        const rect = content.getBoundingClientRect();
        const secondsAt = (clientX - rect.left) / pxPerSecond;
        const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, effectiveZoom * factor));
        if (nextZoom === effectiveZoom) return;
        onZoom(nextZoom);
        requestAnimationFrame(() => {
            const viewportX = clientX - scroller.getBoundingClientRect().left;
            scroller.scrollLeft = Math.max(0, secondsAt * nextZoom - viewportX);
        });
    };

    const startAreaDrag = (event: ReactPointerEvent) => {
        if (tool === 'pan') {
            setDrag({ mode: 'pan', startX: event.clientX, startScroll: scrollRef.current?.scrollLeft ?? 0 });
        } else if (tool === 'zoom') {
            zoomAt(event.clientX, event.altKey ? 1 / ZOOM_STEP : ZOOM_STEP);
        }
    };

    const gridStyle: CSSProperties =
        frameGrid && pxPerFrame >= 5
            ? {
                  backgroundImage: `repeating-linear-gradient(to right, var(--border-subtle) 0 1px, transparent 1px ${pxPerFrame}px)`,
              }
            : {};
    const minorTicksStyle: CSSProperties = {
        backgroundImage: `repeating-linear-gradient(to right, var(--border-subtle) 0 1px, transparent 1px ${Math.max(4, (tickInterval * pxPerSecond) / 5)}px)`,
    };
    const areaCursor = tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : tool === 'zoom' ? 'cursor-zoom-in' : '';
    const menuCueId = menu?.cueId ?? null;
    const selectedCue = selection?.kind === 'cue' ? cues.find((cue) => cue.id === selection.id) : undefined;

    const zoomBy = (factor: number) => onZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, effectiveZoom * factor)));

    return (
        <section
            className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`}
            style={style}
            onContextMenu={(event) => event.preventDefault()}
        >
            <div className="flex min-h-9 flex-wrap items-center gap-1 border-b border-subtle px-2 py-1">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('timeline.title')}</h2>
                <TimelineModeToggle mode={mode} onChange={onModeChange} />
                <span className="mx-1 h-4 w-px bg-line" />
                <button
                    type="button"
                    aria-label={t('timeline.select')}
                    aria-pressed={tool === 'select'}
                    onClick={() => onToolChange('select')}
                    className={toolIconBtn(tool === 'select')}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M3.5 2.5l9 5-4 1-2 4z" />
                    </svg>
                </button>
                <button
                    type="button"
                    aria-label={t('timeline.splitAtPlayhead')}
                    disabled={!selection}
                    onClick={onSplitAtPlayhead}
                    className={toolIconBtn(false)}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <circle cx="4.5" cy="4.5" r="2" />
                        <circle cx="4.5" cy="11.5" r="2" />
                        <path d="M6.2 5.6L13 12M6.2 10.4L13 4" />
                    </svg>
                </button>
                <button
                    type="button"
                    aria-label={t('timeline.magnet')}
                    aria-pressed={snap}
                    onClick={() => onSnap(!snap)}
                    className={toolIconBtn(snap)}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M3.5 2.5v5a4.5 4.5 0 0 0 9 0v-5M3.5 5.5h3M9.5 5.5h3M6.5 2.5v5a1.5 1.5 0 0 0 3 0v-5" />
                    </svg>
                </button>
                <span className="mx-1 h-4 w-px bg-line" />
                {selectedCue ? (
                    <>
                        <span className="text-xs text-muted">{t('timeline.selectedCue')}</span>
                        <span className="tc text-xs tabular-nums">
                            {timecodeMs(fps, toFrame(fps, selectedCue.start))} →{' '}
                            {timecodeMs(fps, toFrame(fps, selectedCue.end))}
                        </span>
                        <span className="tc text-xs text-muted tabular-nums">
                            · {(selectedCue.end - selectedCue.start).toFixed(3).replace('.', ',')} dtk
                        </span>
                    </>
                ) : (
                    <span className="text-xs text-muted">{formatTimeShort(duration)}</span>
                )}
                <span className="flex-1" />
                <button
                    type="button"
                    aria-pressed={frameGrid}
                    onClick={() => onFrameGrid(!frameGrid)}
                    className={btnToggle(frameGrid)}
                >
                    {t('timeline.frameGrid')}
                </button>
                <span className="mx-1 h-4 w-px bg-line" />
                <button
                    type="button"
                    aria-label={t('timeline.zoomOut')}
                    onClick={() => zoomBy(1 / ZOOM_STEP)}
                    className={toolIconBtn(false)}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M3 8h10" />
                    </svg>
                </button>
                <input
                    type="range"
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={1}
                    value={Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, effectiveZoom))}
                    onChange={(event) => onZoom(Number(event.target.value))}
                    aria-label={t('timeline.zoom')}
                    className="h-1 w-24 accent-accent"
                />
                <button
                    type="button"
                    aria-label={t('timeline.zoomIn')}
                    onClick={() => zoomBy(ZOOM_STEP)}
                    className={toolIconBtn(false)}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M8 3v10M3 8h10" />
                    </svg>
                </button>
            </div>

            <div className="flex min-h-0 flex-1 overflow-hidden">
                <div className="flex w-[168px] shrink-0 flex-col border-r border-subtle">
                    <div className="h-6 border-b border-subtle" />
                    <div className="flex h-14 items-center gap-1.5 border-b border-subtle bg-surface-2 px-2.5">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.4}
                            aria-hidden="true"
                            className="shrink-0 text-muted"
                        >
                            <rect x="1.5" y="3.5" width="9" height="9" rx="1.5" />
                            <path d="M10.5 7l4-2v6l-4-2" />
                        </svg>
                        <span className="text-xs font-medium">{t('timeline.track.video')}</span>
                    </div>
                    <div
                        ref={labelScrollRef}
                        data-timeline-labels
                        className="min-h-0 flex-1 overflow-hidden"
                        onWheel={(event) => {
                            const rows = scrollRef.current;
                            if (!rows) return;
                            event.preventDefault();
                            rows.scrollTop += event.deltaY;
                        }}
                    >
                        {rowDefs.map((row) => (
                            <div
                                key={row.key}
                                data-speaker-row={row.key}
                                className="flex h-20 items-center gap-1.5 border-b border-subtle bg-surface-2 px-2.5"
                            >
                                {row.color && (
                                    <span
                                        className="h-2 w-2 shrink-0 rounded-full"
                                        style={{ backgroundColor: row.color }}
                                    />
                                )}
                                <span className="truncate text-xs font-medium" title={row.label}>
                                    {row.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    {/* Ruler + video track: horizontal-scroll mirrors the rows area below,
                        but this header never scrolls vertically, so it (and the CTI line
                        drawn across it) stays put while rows scroll. */}
                    <div
                        ref={headerScrollRef}
                        data-timeline-header
                        className="overflow-hidden"
                        onPointerDown={startAreaDrag}
                        onWheel={(event) => {
                            const rows = scrollRef.current;
                            if (!rows) return;
                            event.preventDefault();
                            rows.scrollLeft += event.deltaX !== 0 ? event.deltaX : event.deltaY;
                        }}
                        onContextMenu={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            setMenu({ x: event.clientX, y: event.clientY, cueId: null });
                        }}
                    >
                        <div className="relative select-none" style={{ width: duration * pxPerSecond }}>
                            <div
                                className="relative h-6 border-b border-subtle"
                                style={minorTicksStyle}
                                onPointerDown={startSeek}
                            >
                                {ticks.map((tick) => (
                                    <div
                                        key={tick}
                                        className="absolute top-0 h-full border-l border-subtle pl-1 font-mono text-[10px] text-ruler"
                                        style={{ left: tick * pxPerSecond }}
                                    >
                                        {formatTimeShort(tick)}
                                    </div>
                                ))}
                            </div>

                            <div className="relative h-14 border-b border-subtle" style={gridStyle}>
                                {segments.map((segment, index) => {
                                    const selected = selection?.kind === 'segment' && selection.id === segment.id;
                                    const segmentDuration = segment.sourceOut - segment.sourceIn;
                                    return (
                                        <div
                                            key={segment.id}
                                            onPointerDown={(event) => startReorder(event, segment)}
                                            title={`${timecode(fps, segment.sourceIn)} – ${timecode(fps, segment.sourceOut)}`}
                                            className={`absolute top-1 h-12 overflow-hidden rounded-sm border text-left text-xs leading-10 whitespace-nowrap ${
                                                tool === 'select' ? 'cursor-grab active:cursor-grabbing' : ''
                                            } ${
                                                selected
                                                    ? 'border-accent bg-accent/15 text-ink'
                                                    : 'border-line bg-surface text-muted hover:border-accent'
                                            }`}
                                            style={{
                                                left: outputStarts[index] * pxPerFrame,
                                                width: segmentDuration * pxPerFrame,
                                            }}
                                        >
                                            <span className="pointer-events-none tabular-nums px-2">
                                                {timecode(fps, segmentDuration)}
                                            </span>
                                            <div
                                                onPointerDown={(event) => startTrim(event, segment, 'in')}
                                                className="absolute inset-y-0 left-0 w-2 cursor-ew-resize hover:bg-accent/40"
                                            />
                                            <div
                                                onPointerDown={(event) => startTrim(event, segment, 'out')}
                                                className="absolute inset-y-0 right-0 w-2 cursor-ew-resize hover:bg-accent/40"
                                            />
                                        </div>
                                    );
                                })}
                                {drag?.mode === 'reorder' && (
                                    <div
                                        className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent"
                                        style={{
                                            left: dropBoundary(drag.dropIndex, drag.id) * pxPerFrame,
                                        }}
                                    />
                                )}
                            </div>

                            <div
                                className="absolute inset-y-0 z-10 w-px cursor-ew-resize bg-accent"
                                style={{ left: currentTime * pxPerSecond }}
                                onPointerDown={startSeek}
                            />
                        </div>
                    </div>

                    <div
                        ref={scrollRef}
                        data-timeline-rows
                        className={`relative min-h-0 min-w-0 flex-1 overflow-x-auto overflow-y-auto ${areaCursor}`}
                        onPointerDown={startAreaDrag}
                        onScroll={syncFromRows}
                        onContextMenu={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            setMenu({ x: event.clientX, y: event.clientY, cueId: null });
                        }}
                    >
                        <div
                            ref={contentRef}
                            className="relative select-none"
                            style={{ width: duration * pxPerSecond }}
                        >
                            {rowDefs.map((row) => {
                                const dropActive =
                                    speakerActive &&
                                    drag?.mode === 'cue-move' &&
                                    drag.dropRowId === row.speakerId &&
                                    drag.dropRowId !== drag.originRowId;
                                return (
                                    <div
                                        key={row.key}
                                        data-speaker-track={row.key}
                                        data-drop-active={dropActive ? 'true' : undefined}
                                        title={
                                            speakerActive
                                                ? t('timeline.track.dropHint', { name: row.label })
                                                : undefined
                                        }
                                        ref={(el) => {
                                            if (!speakerActive) return;
                                            if (el) rowTrackRefs.current.set(row.speakerId, el);
                                            else rowTrackRefs.current.delete(row.speakerId);
                                        }}
                                        className={`relative h-20 border-b border-subtle ${dropActive ? 'bg-accent/10 ring-1 ring-inset ring-accent' : ''}`}
                                        style={gridStyle}
                                    >
                                        {(() => {
                                            const lanes = laneLayout(
                                                row.cues.map((cue) => ({
                                                    id: cue.id,
                                                    startFrame: toFrame(fps, cue.start),
                                                    endFrame: toFrame(fps, cue.end),
                                                })),
                                            );
                                            return row.cues.map((cue) => {
                                                const preview = cuePreview?.id === cue.id ? cuePreview : null;
                                                const startFrame = preview
                                                    ? preview.startFrame
                                                    : toFrame(fps, cue.start);
                                                const endFrame = preview ? preview.endFrame : toFrame(fps, cue.end);
                                                const selected = selection?.kind === 'cue' && selection.id === cue.id;
                                                const sameRowOverlap = speakerActive && overlapsSameRow(cue);
                                                const { lane, laneCount } = lanes[cue.id] ?? {
                                                    lane: 0,
                                                    laneCount: 1,
                                                };
                                                const rect = laneRect(lane, laneCount);
                                                return (
                                                    <button
                                                        key={cue.id}
                                                        type="button"
                                                        data-cue-bar={cue.id}
                                                        onPointerDown={(event) => startCueDrag(event, cue, null)}
                                                        onContextMenu={(event) => {
                                                            event.preventDefault();
                                                            event.stopPropagation();
                                                            onSelect({ kind: 'cue', id: cue.id });
                                                            setMenu({
                                                                x: event.clientX,
                                                                y: event.clientY,
                                                                cueId: cue.id,
                                                            });
                                                        }}
                                                        title={`${formatTime(cue.start)} – ${formatTime(cue.end)} ${cue.text}`}
                                                        className={`absolute overflow-hidden rounded-sm border text-left text-xs whitespace-nowrap ${!preview && tool === 'select' ? 'cursor-grab active:cursor-grabbing' : ''} ${
                                                            selected
                                                                ? 'border-accent bg-accent/15 text-ink'
                                                                : 'border-line bg-surface text-muted hover:border-accent'
                                                        }`}
                                                        style={{
                                                            left: startFrame * pxPerFrame,
                                                            width: Math.max(2, (endFrame - startFrame) * pxPerFrame),
                                                            top: rect.top,
                                                            height: rect.height,
                                                            ...(row.color && !selected ? barTint(row.color) : {}),
                                                        }}
                                                    >
                                                        <span className="pointer-events-none px-2">{cue.text}</span>
                                                        {!isCueStyleEmpty(cueStyles[cue.id]) && (
                                                            <span
                                                                data-cue-override-dot={cue.id}
                                                                title={t('cues.styled')}
                                                                className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-accent"
                                                            />
                                                        )}
                                                        {sameRowOverlap && (
                                                            <span
                                                                data-speaker-overlap={cue.id}
                                                                title={t('timeline.speakerOverlap')}
                                                                className="absolute top-1 left-1 h-1.5 w-1.5 rounded-full bg-danger"
                                                            />
                                                        )}
                                                        <CueHandle
                                                            side="in"
                                                            onPointerDown={(event) => startCueDrag(event, cue, 'in')}
                                                        />
                                                        <CueHandle
                                                            side="out"
                                                            onPointerDown={(event) => startCueDrag(event, cue, 'out')}
                                                        />
                                                    </button>
                                                );
                                            });
                                        })()}
                                        {/* Frame-snap feedback: highlight the snapped in/out lines while a cue moves. */}
                                        {cuePreview && row.cues.some((cue) => cue.id === cuePreview.id) && (
                                            <>
                                                <div
                                                    className="pointer-events-none absolute inset-y-0 z-10 w-px bg-accent"
                                                    style={{ left: cuePreview.startFrame * pxPerFrame }}
                                                />
                                                <div
                                                    className="pointer-events-none absolute inset-y-0 z-10 w-px bg-accent"
                                                    style={{ left: cuePreview.endFrame * pxPerFrame }}
                                                />
                                            </>
                                        )}
                                    </div>
                                );
                            })}

                            <div
                                className="absolute inset-y-0 z-10 w-px cursor-ew-resize bg-accent"
                                style={{ left: currentTime * pxPerSecond }}
                                onPointerDown={startSeek}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Live drag readout: frame-timecode under the cursor while moving a cue. */}
            {dragPointer && cuePreview && (
                <div
                    className="pointer-events-none fixed z-50 rounded-md border border-line bg-panel px-2 py-1 text-[11px] font-medium tabular-nums text-ink shadow-lg"
                    style={{ left: dragPointer.x + 14, top: dragPointer.y + 18 }}
                >
                    {timecode(fps, cuePreview.startFrame)} – {timecode(fps, cuePreview.endFrame)} ·{' '}
                    {cuePreview.startFrame}–{cuePreview.endFrame} f
                </div>
            )}

            {menu &&
                (menuCueId === null ? (
                    <ContextMenu
                        x={menu.x}
                        y={menu.y}
                        label={t('cues.menu.label')}
                        onClose={() => setMenu(null)}
                        items={[{ label: t('cues.menu.insertAtPlayhead'), onSelect: onAddCue }]}
                    />
                ) : (
                    <ContextMenu
                        x={menu.x}
                        y={menu.y}
                        label={t('cues.menu.label')}
                        onClose={() => setMenu(null)}
                        items={[
                            {
                                label: t('cues.menu.insertBefore'),
                                onSelect: () => onInsertCue('before', menuCueId),
                            },
                            {
                                label: t('cues.menu.insertAfter'),
                                onSelect: () => onInsertCue('after', menuCueId),
                            },
                            {
                                label: t('cues.menu.duplicate'),
                                separatorBefore: true,
                                onSelect: () => onDuplicate(menuCueId),
                            },
                            {
                                label: t('cues.menu.delete'),
                                danger: true,
                                onSelect: () => onDelete(menuCueId),
                            },
                        ]}
                    />
                ))}
        </section>
    );

    function dropBoundary(dropIndex: number, dragId: number): number {
        let boundary = 0;
        let counted = 0;
        for (const segment of segments) {
            if (segment.id === dragId) continue;
            if (counted >= dropIndex) break;
            boundary += segment.sourceOut - segment.sourceIn;
            counted++;
        }
        return boundary;
    }
}

/** Speaker row tint: bar border + translucent fill in the speaker color. */
function barTint(color: string): CSSProperties {
    return { borderColor: color, backgroundColor: `${color}26` };
}

const LANE_BAND_TOP = 8; // px — matches the old fixed `top-2`
const LANE_BAND_HEIGHT = 56; // px — matches the old fixed `h-14`
const LANE_GAP = 2; // px between stacked lanes

/**
 * Lane per cue within a row: overlapping cues stack vertically instead of
 * sharing the same rect, so every bar keeps an independently clickable area
 * (fixes F-2 — the old 1-lane layout let the topmost DOM bar swallow clicks
 * meant for the one underneath). Greedy interval partitioning: each cue takes
 * the first lane whose last cue already ended, else opens a new one. This is
 * stricter than `cueTiers`' overlap-count heuristic (`lib/speakers.ts`, mirrored
 * by `cue_tiers` in `src/support/subtitle/ass.rs` for the burned ASS) — that
 * count can land two cues that overlap *each other* on the same tier once a
 * chain is three deep, which is the lane-collision bug this fixes for the
 * timeline. Export tiering is unchanged.
 */
export function laneLayout(
    cues: Array<{ id: number; startFrame: number; endFrame: number }>,
): Record<number, { lane: number; laneCount: number }> {
    const sorted = [...cues].sort((a, b) => a.startFrame - b.startFrame || a.id - b.id);
    const laneEndFrames: number[] = [];
    const lanes: Record<number, number> = {};
    for (const cue of sorted) {
        let lane = laneEndFrames.findIndex((endFrame) => endFrame <= cue.startFrame);
        if (lane === -1) lane = laneEndFrames.length;
        laneEndFrames[lane] = cue.endFrame;
        lanes[cue.id] = lane;
    }
    const laneCount = cues.length ? laneEndFrames.length : 1;
    const layout: Record<number, { lane: number; laneCount: number }> = {};
    for (const cue of cues) layout[cue.id] = { lane: lanes[cue.id], laneCount };
    return layout;
}

/** Pixel rect for a lane: splits the bar's old fixed band evenly, topmost lane first. */
export function laneRect(lane: number, laneCount: number): { top: number; height: number } {
    const height = Math.max(10, (LANE_BAND_HEIGHT - LANE_GAP * (laneCount - 1)) / laneCount);
    return { top: LANE_BAND_TOP + lane * (height + LANE_GAP), height };
}

/** Dedicated cue trim handle: 12px hit area with a grip mark on each cue edge. */
function CueHandle({ side, onPointerDown }: { side: 'in' | 'out'; onPointerDown: (event: ReactPointerEvent) => void }) {
    return (
        <div
            onPointerDown={onPointerDown}
            className={`absolute inset-y-0 flex w-3 cursor-ew-resize touch-none items-center justify-center hover:bg-accent/40 ${
                side === 'in' ? 'left-0' : 'right-0'
            }`}
        >
            <span className="pointer-events-none h-5 w-0.5 rounded-full bg-accent/60" />
        </div>
    );
}
