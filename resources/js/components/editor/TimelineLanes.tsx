import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

import { useT } from '../../i18n';
import { btnToggle } from '../../lib/buttons';
import { cueMoveResult, dragFrame, type InsertSide } from '../../lib/cueOps';
import { filmstripFrameUrl, loadFilmstripMeta, type FilmstripMeta } from '../../lib/filmstrip';
import { formatTime, formatTimeShort } from '../../lib/format';
import { loadWaveform, resamplePeaks, type Waveform } from '../../lib/waveform';
import type { Tool } from '../../lib/editorKeys';
import { asF64, timecode, toFrame, toSeconds, type Fps } from '../../../../lib/time';
import { isCueStyleEmpty, type CueStyle } from '../../../../lib/style';
import type { Speaker } from '../../../../lib/subtitle';
import type { Edge, Segment } from '../../../../lib/timeline';
import type { Cue, Selection } from '../../types/editor';
import { ContextMenu } from './CueContextMenu';
import { MAX_ZOOM, MIN_ZOOM, SNAP_PX, TICK_STEPS, ZOOM_STEP, laneLayout, laneRect } from './TimelinePanel';
import { TimelineModeToggle, type TimelineMode } from './TimelineModeToggle';

interface Props {
    projectId: number;
    segments: Segment[];
    cues: Cue[];
    speakers: Speaker[];
    fps: Fps;
    durationFrames: number;
    currentTime: number;
    selection: Selection;
    mode: TimelineMode;
    onModeChange: (mode: TimelineMode) => void;
    zoom: number;
    onZoom: (zoom: number) => void;
    tool: Tool;
    snap: boolean;
    onSnap: (snap: boolean) => void;
    frameGrid: boolean;
    onFrameGrid: (on: boolean) => void;
    onSelect: (selection: Selection) => void;
    onSeek: (seconds: number) => void;
    onTrim: (id: number, edge: Edge, newSourceFrame: number) => void;
    onReorder: (id: number, newPos: number) => void;
    onDragEnd: () => void;
    onCueTimes: (id: number, startFrame: number, endFrame: number) => void;
    onCueMove: (id: number, startFrame: number, endFrame: number, speakerId: number | undefined) => void;
    onInsertCue: (side: InsertSide, cueId: number) => void;
    onAddCue: () => void;
    onDuplicate: (id: number) => void;
    onDelete: (id: number) => void;
    cueStyles: Record<number, CueStyle>;
    className?: string;
    style?: CSSProperties;
}

// Fixed lane heights, px. Subtitle matches Mode A's row height (h-20) so the two
// modes stay pixel-compatible; the others are new.
const RULER_HEIGHT = 24;
const SUBTITLE_LANE_HEIGHT = 80;
const SPEAKER_LANE_HEIGHT = 28;
const VIDEO_LANE_HEIGHT = 64;
const AUDIO_LANE_HEIGHT = 48;
const SPEAKER_FALLBACK_COLOR = '#9ca3af';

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

/**
 * Mode B: the artifact's fixed 4-lane layout (Subtitle / Pembicara / Video /
 * Audio) instead of Mode A's one-row-per-speaker layout. Ruler/zoom/pan/seek
 * and the cue drag math are intentionally re-implemented here rather than
 * shared with TimelinePanel — that keeps Mode A's proven pointer handling
 * completely untouched (zero regression risk) while this component reuses
 * the same pure helpers (dragFrame, cueMoveResult, laneLayout/laneRect) so
 * the snap and stacking *rules* stay identical between modes.
 */
export function TimelineLanes(props: Props) {
    const {
        projectId,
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
    const headerScrollRef = useRef<HTMLDivElement>(null);
    const audioCanvasRef = useRef<HTMLCanvasElement>(null);
    const latest = useRef(props);
    latest.current = props;

    const [drag, setDrag] = useState<DragState | null>(null);
    const [cuePreview, setCuePreview] = useState<CuePreview | null>(null);
    const [dragPointer, setDragPointer] = useState<{ x: number; y: number } | null>(null);
    const [menu, setMenu] = useState<{ x: number; y: number; cueId: number | null } | null>(null);
    const [filmstrip, setFilmstrip] = useState<FilmstripMeta | null>(null);
    const [waveform, setWaveform] = useState<Waveform | null>(null);
    const [viewport, setViewport] = useState({ scrollLeft: 0, width: 0 });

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

    const viewportRafRef = useRef(0);
    const queueViewportUpdate = () => {
        if (viewportRafRef.current !== 0) return;
        viewportRafRef.current = requestAnimationFrame(() => {
            viewportRafRef.current = 0;
            const el = scrollRef.current;
            if (el) setViewport({ scrollLeft: el.scrollLeft, width: el.clientWidth });
        });
    };
    useEffect(() => {
        queueViewportUpdate();
        window.addEventListener('resize', queueViewportUpdate);
        return () => {
            window.removeEventListener('resize', queueViewportUpdate);
            cancelAnimationFrame(viewportRafRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Whole-track metadata (frame count / peaks) is fetched once and cached
    // server-side; only the *rendering* below is restricted to the visible window.
    useEffect(() => {
        let cancelled = false;
        loadFilmstripMeta(projectId)
            .then((meta) => !cancelled && setFilmstrip(meta))
            .catch(() => !cancelled && setFilmstrip(null));
        loadWaveform(projectId)
            .then((peaks) => !cancelled && setWaveform(peaks))
            .catch(() => !cancelled && setWaveform(null));
        return () => {
            cancelled = true;
        };
    }, [projectId]);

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

    const speakerColor = (speakerId: number | undefined): string =>
        (speakerId != null && speakers.find((speaker) => speaker.id === speakerId)?.color) || SPEAKER_FALLBACK_COLOR;

    useEffect(() => {
        if (zoom > 0) return;
        const width = scrollRef.current?.clientWidth ?? 0;
        if (width > 0) onZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, width / Math.max(0.1, duration))));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const scroller = scrollRef.current;
        if (!scroller) return;
        scroller.scrollLeft = Math.max(0, currentTime * pxPerSecond - scroller.clientWidth / 2);
        queueViewportUpdate();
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
                        // Mode B's Subtitle lane has no per-speaker rows to drop onto — the
                        // speaker never changes here, so origin/drop row are the same value.
                        const cue = latest.current.cues.find((candidate) => candidate.id === drag.id);
                        const result = cueMoveResult(drag, preview, cue?.speakerId, null, null);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [drag]);

    const snapOptions = (free: boolean, dragPxPerFrame: number) => ({
        snap: latest.current.snap,
        free,
        pxPerFrame: dragPxPerFrame,
        snapPx: SNAP_PX,
    });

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
        setDrag(edge === null ? { mode: 'cue-move', ...base } : { mode: 'cue-trim', edge, ...base });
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

    const lanes = laneLayout(
        cues.map((cue) => ({ id: cue.id, startFrame: toFrame(fps, cue.start), endFrame: toFrame(fps, cue.end) })),
    );

    const onRowsScroll = () => {
        if (headerScrollRef.current && scrollRef.current)
            headerScrollRef.current.scrollLeft = scrollRef.current.scrollLeft;
        queueViewportUpdate();
    };

    // Video lane: the backend caps frame count (MAX_FRAMES) so mounting a
    // lightweight placeholder per slot is always cheap — only the <img> fetch
    // itself (the expensive part) is restricted to the visible window.
    const firstVisibleFrame = filmstrip
        ? Math.max(0, Math.floor(viewport.scrollLeft / pxPerSecond / filmstrip.intervalSeconds) - 2)
        : 0;
    const lastVisibleFrame = filmstrip
        ? Math.min(
              filmstrip.count - 1,
              Math.ceil((viewport.scrollLeft + viewport.width) / pxPerSecond / filmstrip.intervalSeconds) + 2,
          )
        : -1;

    useEffect(() => {
        const canvas = audioCanvasRef.current;
        if (!canvas || !waveform || viewport.width <= 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const width = Math.max(1, Math.round(viewport.width));
        canvas.width = width;
        canvas.height = AUDIO_LANE_HEIGHT;
        ctx.clearRect(0, 0, width, AUDIO_LANE_HEIGHT);
        const columns = resamplePeaks(waveform, pxPerSecond, viewport.scrollLeft, viewport.scrollLeft + width);
        const mid = AUDIO_LANE_HEIGHT / 2;
        const computed = getComputedStyle(canvas);
        const activeColor = computed.getPropertyValue('--waveform-active').trim() || '#2f6feb';
        const idleColor = computed.getPropertyValue('--waveform').trim() || '#b4c2d3';
        const playheadLocalX = currentTime * pxPerSecond - viewport.scrollLeft;
        columns.forEach(([lo, hi], index) => {
            ctx.strokeStyle = index < playheadLocalX ? activeColor : idleColor;
            ctx.beginPath();
            ctx.moveTo(index + 0.5, mid - hi * mid);
            ctx.lineTo(index + 0.5, mid - lo * mid);
            ctx.stroke();
        });
    }, [waveform, viewport, pxPerSecond, currentTime]);

    return (
        <section
            className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`}
            style={style}
            onContextMenu={(event) => event.preventDefault()}
        >
            <header className="flex items-center justify-between border-b border-subtle px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('timeline.title')}</h2>
                <div className="flex items-center gap-3">
                    <TimelineModeToggle mode={mode} onChange={onModeChange} />
                    <span className="text-xs text-muted">{formatTimeShort(duration)}</span>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 overflow-hidden">
                <div className="flex w-32 shrink-0 flex-col border-r border-subtle">
                    <div style={{ height: RULER_HEIGHT }} className="border-b border-subtle" />
                    {(
                        [
                            ['subtitle', t('timeline.lane.subtitle'), SUBTITLE_LANE_HEIGHT],
                            ['speaker', t('timeline.lane.speaker'), SPEAKER_LANE_HEIGHT],
                            ['video', t('timeline.lane.video'), VIDEO_LANE_HEIGHT],
                            ['audio', t('timeline.lane.audio'), AUDIO_LANE_HEIGHT],
                        ] as const
                    ).map(([key, label, height]) => (
                        <div key={key} style={{ height }} className="flex items-center border-b border-subtle px-2">
                            <span className="truncate text-[10px] tracking-wide text-muted uppercase" title={label}>
                                {label}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <div
                        ref={headerScrollRef}
                        className="overflow-hidden"
                        onPointerDown={startAreaDrag}
                        onWheel={(event) => {
                            const rows = scrollRef.current;
                            if (!rows) return;
                            event.preventDefault();
                            rows.scrollLeft += event.deltaX !== 0 ? event.deltaX : event.deltaY;
                        }}
                    >
                        <div
                            className="relative select-none"
                            style={{ width: duration * pxPerSecond, height: RULER_HEIGHT }}
                        >
                            <div className="relative h-full" style={minorTicksStyle} onPointerDown={startSeek}>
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
                        </div>
                    </div>

                    <div
                        ref={scrollRef}
                        data-timeline-lanes
                        className={`relative min-h-0 min-w-0 flex-1 overflow-x-auto overflow-y-auto ${areaCursor}`}
                        onPointerDown={startAreaDrag}
                        onScroll={onRowsScroll}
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
                            <div
                                className="absolute inset-x-0 top-0 z-20 w-px cursor-ew-resize bg-accent"
                                style={{
                                    left: currentTime * pxPerSecond,
                                    height:
                                        SUBTITLE_LANE_HEIGHT +
                                        SPEAKER_LANE_HEIGHT +
                                        VIDEO_LANE_HEIGHT +
                                        AUDIO_LANE_HEIGHT,
                                }}
                                onPointerDown={startSeek}
                            />

                            {/* Subtitle lane: cue bars, greedy-partitioned into stacked sub-lanes on overlap. */}
                            <div
                                data-lane="subtitle"
                                className="relative border-b border-subtle"
                                style={{ height: SUBTITLE_LANE_HEIGHT, ...gridStyle }}
                            >
                                {cues.map((cue) => {
                                    const preview = cuePreview?.id === cue.id ? cuePreview : null;
                                    const startFrame = preview ? preview.startFrame : toFrame(fps, cue.start);
                                    const endFrame = preview ? preview.endFrame : toFrame(fps, cue.end);
                                    const selected = selection?.kind === 'cue' && selection.id === cue.id;
                                    const { lane, laneCount } = lanes[cue.id] ?? { lane: 0, laneCount: 1 };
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
                                                setMenu({ x: event.clientX, y: event.clientY, cueId: cue.id });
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
                                            }}
                                        >
                                            <span className="pointer-events-none px-2">{cue.text}</span>
                                            {!isCueStyleEmpty(cueStyles[cue.id]) && (
                                                <span
                                                    title={t('cues.styled')}
                                                    className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-accent"
                                                />
                                            )}
                                            <div
                                                onPointerDown={(event) => startCueDrag(event, cue, 'in')}
                                                className="absolute inset-y-0 left-0 flex w-3 cursor-ew-resize touch-none items-center justify-center hover:bg-accent/40"
                                            >
                                                <span className="pointer-events-none h-5 w-0.5 rounded-full bg-accent/60" />
                                            </div>
                                            <div
                                                onPointerDown={(event) => startCueDrag(event, cue, 'out')}
                                                className="absolute inset-y-0 right-0 flex w-3 cursor-ew-resize touch-none items-center justify-center hover:bg-accent/40"
                                            >
                                                <span className="pointer-events-none h-5 w-0.5 rounded-full bg-accent/60" />
                                            </div>
                                        </button>
                                    );
                                })}
                                {cuePreview && (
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

                            {/* Pembicara lane: read-only — which speaker is active over time. */}
                            <div
                                data-lane="speaker"
                                className="relative border-b border-subtle"
                                style={{ height: SPEAKER_LANE_HEIGHT }}
                            >
                                {cues.map((cue) => {
                                    const preview = cuePreview?.id === cue.id ? cuePreview : null;
                                    const startFrame = preview ? preview.startFrame : toFrame(fps, cue.start);
                                    const endFrame = preview ? preview.endFrame : toFrame(fps, cue.end);
                                    const color = speakerColor(cue.speakerId);
                                    return (
                                        <div
                                            key={cue.id}
                                            title={
                                                speakers.find((speaker) => speaker.id === cue.speakerId)?.name ??
                                                t('timeline.track.unassigned')
                                            }
                                            className="absolute top-1 bottom-1 rounded-xs"
                                            style={{
                                                left: startFrame * pxPerFrame,
                                                width: Math.max(2, (endFrame - startFrame) * pxPerFrame),
                                                backgroundColor: color,
                                            }}
                                        />
                                    );
                                })}
                            </div>

                            {/* Video lane: filmstrip thumbnails behind the EDL segment trim/reorder bars. */}
                            <div
                                data-lane="video"
                                className="relative overflow-hidden border-b border-subtle bg-video"
                                style={{ height: VIDEO_LANE_HEIGHT }}
                            >
                                {filmstrip ? (
                                    Array.from({ length: filmstrip.count }, (_, index) => {
                                        const left = index * filmstrip.intervalSeconds * pxPerSecond;
                                        const width = Math.max(1, filmstrip.intervalSeconds * pxPerSecond);
                                        const visible = index >= firstVisibleFrame && index <= lastVisibleFrame;
                                        return (
                                            <div
                                                key={index}
                                                className="absolute top-0 h-full overflow-hidden bg-surface-2"
                                                style={{ left, width }}
                                            >
                                                {visible && (
                                                    <img
                                                        src={filmstripFrameUrl(projectId, index)}
                                                        loading="lazy"
                                                        decoding="async"
                                                        alt=""
                                                        className="h-full w-full object-cover"
                                                        onError={(event) => {
                                                            event.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <span className="absolute inset-0 flex items-center justify-center text-[10px] text-muted">
                                        {t('timeline.lane.videoLoading')}
                                    </span>
                                )}
                                {segments.map((segment, index) => {
                                    const selected = selection?.kind === 'segment' && selection.id === segment.id;
                                    const segmentDuration = segment.sourceOut - segment.sourceIn;
                                    return (
                                        <div
                                            key={segment.id}
                                            onPointerDown={(event) => startReorder(event, segment)}
                                            title={`${timecode(fps, segment.sourceIn)} – ${timecode(fps, segment.sourceOut)}`}
                                            className={`absolute top-1 bottom-1 overflow-hidden rounded-sm border text-left text-xs leading-10 whitespace-nowrap ${tool === 'select' ? 'cursor-grab active:cursor-grabbing' : ''} ${
                                                selected
                                                    ? 'border-accent bg-accent/15 text-ink'
                                                    : 'border-line/70 hover:border-accent'
                                            }`}
                                            style={{
                                                left: outputStarts[index] * pxPerFrame,
                                                width: segmentDuration * pxPerFrame,
                                            }}
                                        >
                                            <span className="pointer-events-none px-2 tabular-nums">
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
                                        style={{ left: dropBoundary(drag.dropIndex, drag.id, segments) * pxPerFrame }}
                                    />
                                )}
                            </div>

                            {/* Audio lane: canvas sized to the viewport, redrawn only for the visible pixel range. */}
                            <div
                                data-lane="audio"
                                className="relative overflow-hidden"
                                style={{ height: AUDIO_LANE_HEIGHT }}
                            >
                                {waveform ? (
                                    <canvas
                                        ref={audioCanvasRef}
                                        className="absolute top-0"
                                        style={{ left: viewport.scrollLeft }}
                                    />
                                ) : (
                                    <span className="absolute inset-0 flex items-center justify-center text-[10px] text-muted">
                                        {t('timeline.lane.audioLoading')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="flex items-center gap-3 border-t border-subtle px-3 py-1.5">
                <span className="text-lg font-medium tabular-nums text-ink">
                    {timecode(fps, toFrame(fps, currentTime))}
                </span>
                <div className="flex items-center gap-1.5">
                    <label className="flex items-center gap-1 text-[10px] text-muted">
                        {t('timeline.zoom')}
                        <input
                            type="range"
                            min={MIN_ZOOM}
                            max={MAX_ZOOM}
                            step={1}
                            value={Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, effectiveZoom))}
                            onChange={(event) => onZoom(Number(event.target.value))}
                            aria-label={t('timeline.zoom')}
                            className="w-24"
                        />
                    </label>
                    <button type="button" aria-pressed={snap} onClick={() => onSnap(!snap)} className={btnToggle(snap)}>
                        {t('timeline.snap')}
                    </button>
                    <button
                        type="button"
                        aria-pressed={frameGrid}
                        onClick={() => onFrameGrid(!frameGrid)}
                        className={btnToggle(frameGrid)}
                    >
                        {t('timeline.frameGrid')}
                    </button>
                </div>
                <span className="ml-auto text-xs tabular-nums text-muted">{formatTimeShort(duration)}</span>
            </footer>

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
                            { label: t('cues.menu.insertBefore'), onSelect: () => onInsertCue('before', menuCueId) },
                            { label: t('cues.menu.insertAfter'), onSelect: () => onInsertCue('after', menuCueId) },
                            {
                                label: t('cues.menu.duplicate'),
                                separatorBefore: true,
                                onSelect: () => onDuplicate(menuCueId),
                            },
                            { label: t('cues.menu.delete'), danger: true, onSelect: () => onDelete(menuCueId) },
                        ]}
                    />
                ))}
        </section>
    );
}

function dropBoundary(dropIndex: number, dragId: number, segments: Segment[]): number {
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
