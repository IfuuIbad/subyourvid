import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
    type RefObject,
} from 'react';

import { t, useT } from '../../i18n';
import { avatarImageUrl } from '../../lib/avatarApi';
import { topbarIconBtn } from '../../lib/buttons';
import { formatResolution } from '../../lib/format';
import {
    SNAP_TARGETS,
    distanceFromBoxCenter,
    hitTestCue,
    hitTestHandle,
    ratioFromPointer,
    scaleFromHandleDrag,
    type Box,
} from '../../lib/dragPosition';
import {
    AVATAR_ENTRANCE_MS,
    AVATAR_ENTRANCE_RISE_PX,
    AVATAR_EXIT_MS,
    DEFAULT_AVATAR_SIZE,
    defaultAvatarPosition,
    effectiveDisplayMode,
    speakingWindow,
} from '../../../../lib/avatar';
import {
    frameMs,
    karaokeWords,
    motionEffect,
    transformAt,
    wordBounceWords,
    wordGlowWords,
    type KaraokeWord,
    type WordBounceWord,
    type WordGlowWord,
} from '../../../../lib/effects';
import { placementAlignment, placementFontScale, tierFontScale, tierOffsetY } from '../../../../lib/placement';
import { cueTiers, resolveCueStyle, speakerColorOf, speakerThemeOf } from '../../../../lib/speakers';
import { transitionAt } from '../../../../lib/transitions';
import { asF64, timecodeMs, toFrame, toSeconds } from '../../../../lib/time';
import { rgbaToCss, type CueStyle, type Rgba, type TextStyle } from '../../../../lib/style';
import type { Speaker } from '../../../../lib/subtitle';
import type { Cue, Project } from '../../types/editor';

const SPEED_STEPS = [0.5, 1, 1.5, 2];

interface Props {
    project: Project;
    cues: Cue[];
    onFrame?: (frame: number, seconds: number) => void;
    /** External handle to the <video> so callers (cue list, timeline) can seek. */
    videoRef?: RefObject<HTMLVideoElement | null>;
    baseStyle: TextStyle;
    cueStyles: Record<number, CueStyle>;
    speakers?: Speaker[];
    /** Drag-to-position on the preview: selects the dragged cue, then commits its ratio on release. */
    onCueSelect?: (id: number) => void;
    onCuePositionCommit?: (cueId: number, position: { x: number; y: number }) => void;
    /** Shows the corner resize handle on this cue's last-drawn box. */
    selectedCueId?: number;
    onCueScaleCommit?: (cueId: number, scale: number) => void;
    /** Drag-to-position an avatar/name-tag overlay; only draggable while that speaker is active. */
    onAvatarPositionCommit?: (speakerId: number, position: { x: number; y: number }) => void;
    /** Persistent safe-margin guide (artifact's "Area aman" toggle), independent of the drag-only guide below. */
    showSafeArea?: boolean;
    onToggleSafeArea?: () => void;
    className?: string;
    style?: CSSProperties;
}

/** Imperative player control for the editor's keyboard shortcuts (JKL shuttle etc.). */
export interface PlayerHandle {
    togglePlay(): void;
    seekToFrame(frame: number): void;
    stepFrames(delta: number): void;
    seekToEnd(): void;
    shuttle(direction: 'back' | 'pause' | 'forward'): void;
}

export const PreviewPanel = forwardRef<PlayerHandle, Props>(function PreviewPanel(
    {
        project,
        cues,
        onFrame,
        baseStyle,
        cueStyles,
        speakers,
        onCueSelect,
        onCuePositionCommit,
        selectedCueId,
        onCueScaleCommit,
        onAvatarPositionCommit,
        showSafeArea = false,
        onToggleSafeArea,
        videoRef: externalVideoRef,
        className,
        style,
    }: Props,
    ref,
) {
    const t = useT();
    const { fps } = project;
    const fallbackVideoRef = useRef<HTMLVideoElement>(null);
    const videoRef = externalVideoRef ?? fallbackVideoRef;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const onFrameRef = useRef(onFrame);
    // Live drag state (ref, not React state): the rAF loop below already
    // redraws every tick, so mutating this is enough for instant feedback
    // without fighting the undo stack mid-drag. boxesRef holds each active
    // cue's last-drawn bounding box (CSS px) for pointerdown hit-testing.
    const dragRef = useRef<{ cueId: number; x: number; y: number } | null>(null);
    // Corner-handle resize: live scale readout while dragging; startDistance
    // anchors the drag's distance-from-center ratio (see scaleFromHandleDrag).
    const resizeRef = useRef<{ cueId: number; scale: number; startScale: number; startDistance: number } | null>(null);
    const boxesRef = useRef<Map<number, Box>>(new Map());
    // Same drag pattern for avatars, keyed by speakerId; avatarImagesRef caches
    // the <img> elements avatar mode draws (loaded once, reused every frame).
    const avatarDragRef = useRef<{ speakerId: number; x: number; y: number } | null>(null);
    const avatarBoxesRef = useRef<Map<number, Box>>(new Map());
    const avatarImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
    const [playing, setPlaying] = useState(false);
    const [frame, setFrame] = useState(0);
    const [maxFrame, setMaxFrame] = useState<number | null>(null);
    const [speed, setSpeed] = useState(1);
    const [muted, setMuted] = useState(false);
    const shuttleRef = useRef<{ direction: 'back' | 'forward' | null; rate: number }>({ direction: null, rate: 1 });

    useEffect(() => {
        onFrameRef.current = onFrame;
    });

    // rAF loop: display frame is floor(currentTime * fps); the overlay redraws
    // every tick so seeks and frame steps land instantly, even while paused.
    useEffect(() => {
        let rafId = 0;
        let lastFrame = -1;
        let lastNow = 0;
        const tick = (now: number) => {
            rafId = requestAnimationFrame(tick);
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas) return;
            const shuttle = shuttleRef.current;
            if (shuttle.direction === 'back') {
                // shortcut: reverse has no native playback support; step the clock
                // backwards per rAF tick instead, upgrade to WebCodecs if quality matters.
                const delta = lastNow === 0 ? 0 : ((now - lastNow) / 1000) * shuttle.rate;
                video.currentTime = Math.max(0, video.currentTime - delta);
            }
            lastNow = now;
            // shortcut: +1e-3 frames absorbs Chrome's 1µs currentTime readback
            // quantization (floor(t*fps) alone reads N-1 right after seeking to
            // frame N); stays far below one frame, raise only past ~1200 fps.
            const current = Math.floor(video.currentTime * asF64(fps) + 1e-3);
            drawOverlay(
                canvas,
                current,
                fps,
                cues,
                cueStyles,
                speakers,
                baseStyle,
                dragRef.current,
                boxesRef.current,
                selectedCueId,
                resizeRef.current,
                project.id,
                avatarDragRef.current,
                avatarBoxesRef.current,
                avatarImagesRef.current,
                showSafeArea,
            );
            if (current !== lastFrame) {
                lastFrame = current;
                setFrame(current);
                onFrameRef.current?.(current, video.currentTime);
            }
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [fps, cues, cueStyles, speakers, baseStyle, selectedCueId, project.id, showSafeArea]);

    const seekToFrame = useCallback(
        (target: number) => {
            const video = videoRef.current;
            if (!video) return;
            const clamped = Math.max(0, maxFrame === null ? target : Math.min(target, maxFrame));
            video.currentTime = toSeconds(fps, clamped);
        },
        [fps, maxFrame],
    );

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;
        shuttleRef.current.direction = null;
        shuttleRef.current.rate = 1;
        video.playbackRate = speed;
        if (video.paused) void video.play().catch(() => setPlaying(false));
        else video.pause();
    };

    // JKL shuttle: repeated presses double the rate up to 16x. Reverse playback
    // is stepped by the rAF loop (no native reverse in <video>).
    const shuttle = (direction: 'back' | 'pause' | 'forward') => {
        const video = videoRef.current;
        if (!video) return;
        const state = shuttleRef.current;
        if (direction === 'pause') {
            state.direction = null;
            state.rate = 1;
            video.playbackRate = 1;
            video.pause();
            return;
        }
        state.rate = state.direction === direction ? Math.min(state.rate * 2, 16) : 1;
        state.direction = direction;
        if (direction === 'forward') {
            video.playbackRate = state.rate;
            void video.play().catch(() => setPlaying(false));
        } else {
            video.pause();
            video.playbackRate = 1;
        }
    };

    useImperativeHandle(
        ref,
        () => ({
            togglePlay,
            seekToFrame,
            stepFrames: (delta: number) => {
                const video = videoRef.current;
                if (!video) return;
                seekToFrame(Math.floor(video.currentTime * asF64(fps) + 1e-3) + delta);
            },
            seekToEnd: () => seekToFrame(maxFrame ?? Math.max(0, project.durationFrames - 1)),
            shuttle,
        }),
        // togglePlay/shuttle only touch refs, so stale closures are harmless.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [fps, maxFrame, project.durationFrames, seekToFrame],
    );

    const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;

        // Avatars draw on top of cue text, so they win a hit-test tie.
        const avatarHit = hitTestCue(px, py, avatarBoxesRef.current);
        if (avatarHit !== null) {
            canvas.setPointerCapture(event.pointerId);
            canvas.style.cursor = 'grabbing';
            avatarDragRef.current = { speakerId: avatarHit, ...ratioFromPointer(event.clientX, event.clientY, rect) };
            return;
        }

        const selectedBox = selectedCueId === undefined ? undefined : boxesRef.current.get(selectedCueId);
        if (selectedCueId !== undefined && hitTestHandle(px, py, selectedBox) && selectedBox) {
            const cue = cues.find((entry) => entry.id === selectedCueId);
            const startScale = cue
                ? resolveCueStyle(
                      cueStyles[selectedCueId],
                      speakerThemeOf(speakers, cue.speakerId),
                      baseStyle,
                      speakerColorOf(speakers, cue.speakerId),
                  ).scale
                : 1;
            canvas.setPointerCapture(event.pointerId);
            canvas.style.cursor = 'nwse-resize';
            resizeRef.current = {
                cueId: selectedCueId,
                scale: startScale,
                startScale,
                startDistance: distanceFromBoxCenter(px, py, selectedBox),
            };
            return;
        }

        const hit = hitTestCue(px, py, boxesRef.current);
        if (hit === null) return;
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = 'grabbing';
        dragRef.current = { cueId: hit, ...ratioFromPointer(event.clientX, event.clientY, rect) };
        onCueSelect?.(hit);
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (avatarDragRef.current) {
            avatarDragRef.current = {
                speakerId: avatarDragRef.current.speakerId,
                ...ratioFromPointer(event.clientX, event.clientY, rect),
            };
            return;
        }
        if (resizeRef.current) {
            const box = boxesRef.current.get(resizeRef.current.cueId);
            if (box) {
                const px = event.clientX - rect.left;
                const py = event.clientY - rect.top;
                resizeRef.current = {
                    ...resizeRef.current,
                    scale: scaleFromHandleDrag(
                        px,
                        py,
                        box,
                        resizeRef.current.startScale,
                        resizeRef.current.startDistance,
                    ),
                };
            }
            return;
        }
        if (!dragRef.current) return;
        dragRef.current = { cueId: dragRef.current.cueId, ...ratioFromPointer(event.clientX, event.clientY, rect) };
    };

    const handlePointerUp = () => {
        const canvas = canvasRef.current;
        if (canvas) canvas.style.cursor = '';
        const resize = resizeRef.current;
        resizeRef.current = null;
        if (resize) {
            onCueScaleCommit?.(resize.cueId, resize.scale);
            return;
        }
        const drag = dragRef.current;
        const avatarDrag = avatarDragRef.current;
        dragRef.current = null;
        avatarDragRef.current = null;
        if (canvas) canvas.style.cursor = '';
        if (drag) onCuePositionCommit?.(drag.cueId, { x: drag.x, y: drag.y });
        if (avatarDrag) onAvatarPositionCommit?.(avatarDrag.speakerId, { x: avatarDrag.x, y: avatarDrag.y });
    };

    return (
        <section className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`} style={style}>
            <header className="flex h-10 shrink-0 items-center gap-2 border-b border-subtle px-3">
                <button
                    type="button"
                    aria-haspopup="listbox"
                    className="inline-flex h-6 items-center gap-1 rounded-sm border border-line bg-surface-2 py-0 pr-1.5 pl-2 text-xs"
                >
                    {t('preview.adjust')}
                    <svg
                        width="12"
                        height="12"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="text-muted"
                    >
                        <path d="M4.5 6.5L8 10l3.5-3.5" />
                    </svg>
                </button>
                <span className="text-[11px] text-muted tabular-nums">
                    {formatResolution(project.width, project.height)}
                </span>
                <span className="flex-1" />
                <button
                    type="button"
                    aria-label={t('preview.safeArea')}
                    aria-pressed={showSafeArea}
                    onClick={onToggleSafeArea}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-sm border ${
                        showSafeArea
                            ? 'border-accent-border bg-accent-subtle text-accent-text'
                            : 'border-line bg-surface-2 text-secondary'
                    }`}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        aria-hidden="true"
                    >
                        <rect x="1.5" y="3" width="13" height="10" rx="1" />
                        <rect x="4" y="5" width="8" height="6" strokeDasharray="1.5 1.5" />
                    </svg>
                </button>
            </header>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-surface p-4">
                <div className="relative aspect-video h-full overflow-hidden rounded-sm border border-line bg-video">
                    <video
                        ref={videoRef}
                        src={project.videoSrc}
                        className="absolute inset-0 h-full w-full"
                        playsInline
                        preload="metadata"
                        onPlay={() => setPlaying(true)}
                        onPause={() => setPlaying(false)}
                        onLoadedMetadata={(event) => {
                            const { duration } = event.currentTarget;
                            if (Number.isFinite(duration)) setMaxFrame(Math.max(0, toFrame(fps, duration) - 1));
                        }}
                    />
                    <canvas
                        ref={canvasRef}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        className="absolute inset-0 h-full w-full"
                    />
                </div>
            </div>

            <div className="flex h-11 shrink-0 flex-wrap items-center gap-1 border-t border-subtle px-3">
                <button
                    type="button"
                    onClick={() => seekToFrame(0)}
                    aria-label={t('preview.seekStart')}
                    className={topbarIconBtn}
                >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <rect x="3" y="3.5" width="1.6" height="9" rx=".5" />
                        <path d="M13 4.2v7.6a.5.5 0 0 1-.8.4L6.6 8.4a.5.5 0 0 1 0-.8l5.6-3.8a.5.5 0 0 1 .8.4z" />
                    </svg>
                </button>
                <button
                    type="button"
                    onClick={() => seekToFrame(frame - 1)}
                    aria-label={t('preview.stepBack')}
                    className={topbarIconBtn}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M9.5 4L5.5 8l4 4" />
                    </svg>
                </button>
                <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? t('preview.pause') : t('preview.play')}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-surface"
                >
                    {playing ? (
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                            <rect x="4" y="3" width="3" height="10" rx="1" />
                            <rect x="9" y="3" width="3" height="10" rx="1" />
                        </svg>
                    ) : (
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                            <path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z" />
                        </svg>
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => seekToFrame(frame + 1)}
                    aria-label={t('preview.stepForward')}
                    className={topbarIconBtn}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M6.5 4l4 4-4 4" />
                    </svg>
                </button>
                <span className="ml-2 text-sm font-medium tabular-nums">{timecodeMs(fps, frame)}</span>
                <span className="text-xs text-muted tabular-nums">
                    / {timecodeMs(fps, maxFrame ?? project.durationFrames - 1)}
                </span>
                <span className="flex-1" />
                <button
                    type="button"
                    aria-label={t('preview.speed')}
                    onClick={() => {
                        const next = SPEED_STEPS[(SPEED_STEPS.indexOf(speed) + 1) % SPEED_STEPS.length];
                        setSpeed(next);
                        const video = videoRef.current;
                        if (video) video.playbackRate = next;
                    }}
                    className="inline-flex h-6 items-center rounded-sm border border-line bg-surface-2 px-1.5 text-xs"
                >
                    <span className="tabular-nums">{speed.toFixed(1)}×</span>
                </button>
                <button
                    type="button"
                    aria-label={t('preview.volume')}
                    aria-pressed={muted}
                    onClick={() => {
                        const video = videoRef.current;
                        if (!video) return;
                        video.muted = !video.muted;
                        setMuted(video.muted);
                    }}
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
                        {muted ? (
                            <path d="M2.5 6v4h2.5l3.5 3V3L5 6zM11 5l4 6M15 5l-4 6" />
                        ) : (
                            <path d="M2.5 6v4h2.5l3.5 3V3L5 6zM11 5.5a3.5 3.5 0 0 1 0 5" />
                        )}
                    </svg>
                </button>
            </div>
        </section>
    );
});

// Canvas mirror of the Rust ASS renderer (src/support/subtitle/ass.rs): sizes
// scale from the 1080-height reference, styles resolve base <- speaker theme
// <- per-cue override, \fad modulates alpha over cue time, glow draws via
// shadowBlur, and lib/effects.ts reproduces the motion-effect ASS tag timelines.
// Overlapping cues draw tiered (lib/placement.ts), matching the burned output.
function drawOverlay(
    canvas: HTMLCanvasElement,
    frame: number,
    fps: Project['fps'],
    cues: Cue[],
    cueStyles: Record<number, CueStyle>,
    speakers: Speaker[] | undefined,
    baseStyle: TextStyle,
    drag: { cueId: number; x: number; y: number } | null,
    boxesOut: Map<number, Box>,
    selectedCueId: number | undefined,
    resize: { cueId: number; scale: number } | null,
    projectId: number,
    avatarDrag: { speakerId: number; x: number; y: number } | null,
    avatarBoxesOut: Map<number, Box>,
    avatarImages: Map<string, HTMLImageElement>,
    showSafeArea: boolean,
) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    boxesOut.clear();
    avatarBoxesOut.clear();

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    const backingWidth = Math.round(width * dpr);
    const backingHeight = Math.round(height * dpr);
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (showSafeArea) {
        const line = getComputedStyle(canvas).getPropertyValue('--sy-border').trim() || '#8a919a';
        strokeSafeArea(ctx, width, height, line);
    }

    // Overlap tiers are static per cue (mirrors ass.rs `cue_tiers`).
    const framedCues = cues.map((cue) => ({
        id: cue.id,
        startFrame: toFrame(fps, cue.start),
        endFrame: toFrame(fps, cue.end),
        speakerId: cue.speakerId,
    }));
    const tiers = cueTiers(framedCues);
    const active = cues
        .filter((cue) => toFrame(fps, cue.start) <= frame && frame < toFrame(fps, cue.end))
        .sort((a, b) => toFrame(fps, a.start) - toFrame(fps, b.start) || a.id - b.id);
    for (const cue of active) {
        const style = resolveCueStyle(
            cueStyles[cue.id],
            speakerThemeOf(speakers, cue.speakerId),
            baseStyle,
            speakerColorOf(speakers, cue.speakerId),
        );
        const positionOverride = drag && drag.cueId === cue.id ? { x: drag.x, y: drag.y } : style.position;
        drawCue(ctx, cue, style, tiers[cue.id] ?? 0, frame, fps, width, height, positionOverride, boxesOut);
    }
    if (drag) drawDragOverlay(ctx, canvas, drag.x, drag.y, boxesOut.get(drag.cueId), width, height);

    for (const speaker of speakers ?? []) {
        drawAvatar(
            ctx,
            speaker,
            framedCues,
            frame,
            fps,
            width,
            height,
            projectId,
            avatarDrag,
            avatarImages,
            avatarBoxesOut,
        );
    }
    if (avatarDrag) {
        drawDragOverlay(
            ctx,
            canvas,
            avatarDrag.x,
            avatarDrag.y,
            avatarBoxesOut.get(avatarDrag.speakerId),
            width,
            height,
        );
    }
    if (selectedCueId !== undefined) {
        drawResizeHandle(ctx, canvas, boxesOut.get(selectedCueId), resize?.cueId === selectedCueId ? resize : null);
    }
}

/** Corner resize handle on the selected cue's box, with a live percent readout while dragging. */
function drawResizeHandle(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    box: Box | undefined,
    resize: { scale: number } | null,
) {
    if (!box) return;
    const computed = getComputedStyle(canvas);
    const accent = computed.getPropertyValue('--accent').trim() || '#2f6feb';
    const hx = box.left + box.width;
    const hy = box.top + box.height;

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 1.5;
    ctx.fillRect(hx - 5, hy - 5, 10, 10);
    ctx.strokeRect(hx - 5, hy - 5, 10, 10);

    if (resize) {
        const label = `${Math.round(resize.scale * 100)}%`;
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const metrics = ctx.measureText(label);
        const padX = 6;
        const padY = 4;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(hx - metrics.width / 2 - padX, hy - 14 - padY - 12, metrics.width + padX * 2, 14 + padY);
        ctx.fillStyle = accent;
        ctx.fillText(label, hx, hy - 12);
    }
    ctx.restore();
}

/**
 * This speaker's avatar image or name tag, shown only while they have an
 * active cue (mirrors the export's `enable=between(...)` window), with the
 * same fade+rise entrance / fade exit as the burned overlay.
 */
function drawAvatar(
    ctx: CanvasRenderingContext2D,
    speaker: Speaker,
    framedCues: Array<{ startFrame: number; endFrame: number; speakerId?: number }>,
    frame: number,
    fps: Project['fps'],
    width: number,
    height: number,
    projectId: number,
    avatarDrag: { speakerId: number; x: number; y: number } | null,
    avatarImages: Map<string, HTMLImageElement>,
    boxesOut: Map<number, Box>,
) {
    const mode = effectiveDisplayMode(speaker.displayMode ?? 'subtitle', Boolean(speaker.avatarPath));
    if (mode === 'subtitle') return;
    const speaking = speakingWindow(framedCues, speaker.id, frame);
    if (!speaking.active) return;

    const size = speaker.avatarSize ?? DEFAULT_AVATAR_SIZE;
    const position =
        avatarDrag && avatarDrag.speakerId === speaker.id
            ? { x: avatarDrag.x, y: avatarDrag.y }
            : (speaker.avatarPosition ?? defaultAvatarPosition(size));

    const entranceMs = frameMs(fps, speaking.elapsedFrames);
    const exitMs = frameMs(fps, speaking.remainingFrames);
    let alpha = 1;
    if (entranceMs < AVATAR_ENTRANCE_MS) alpha = Math.min(alpha, entranceMs / AVATAR_ENTRANCE_MS);
    if (exitMs < AVATAR_EXIT_MS) alpha = Math.min(alpha, exitMs / AVATAR_EXIT_MS);
    const riseScale = Math.max(0, 1 - entranceMs / AVATAR_ENTRANCE_MS);
    const riseOffsetPx = riseScale * AVATAR_ENTRANCE_RISE_PX;

    const cx = position.x * width;
    const cy = position.y * height - riseOffsetPx;
    const targetHeight = size * height;

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, alpha));

    let box: Box;
    if (mode === 'avatar') {
        const image = loadedAvatarImage(avatarImageUrl(projectId, speaker.id), avatarImages);
        if (!image) {
            ctx.restore();
            return;
        }
        const targetWidth = targetHeight * (image.naturalWidth / image.naturalHeight || 1);
        ctx.drawImage(image, cx - targetWidth / 2, cy - targetHeight / 2, targetWidth, targetHeight);
        box = { left: cx - targetWidth / 2, top: cy - targetHeight / 2, width: targetWidth, height: targetHeight };
    } else {
        const fontSize = Math.max(1, targetHeight * 0.35);
        ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const padX = fontSize * 0.5;
        const padY = fontSize * 0.3;
        const textWidth = ctx.measureText(speaker.name).width;
        const boxWidth = textWidth + padX * 2;
        const boxHeight = fontSize + padY * 2;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(cx - boxWidth / 2, cy - boxHeight / 2, boxWidth, boxHeight);
        ctx.fillStyle = '#fff';
        ctx.fillText(speaker.name, cx, cy);
        box = { left: cx - boxWidth / 2, top: cy - boxHeight / 2, width: boxWidth, height: boxHeight };
    }
    ctx.restore();
    boxesOut.set(speaker.id, box);
}

/** Lazily loads (and caches) the `<img>` for an avatar mode overlay; drawable once it has decoded. */
function loadedAvatarImage(url: string, cache: Map<string, HTMLImageElement>): HTMLImageElement | null {
    let image = cache.get(url);
    if (!image) {
        image = new Image();
        image.src = url;
        cache.set(url, image);
    }
    return image.complete && image.naturalWidth > 0 ? image : null;
}

/** Safe-area border, active snap guides, the dragged item's handle box, and a live X/Y readout. */
const SAFE_AREA_MARGIN = 0.05;

/** Dashed safe-margin rect, shared by the drag-time guide and the persistent "Area aman" toggle. */
function strokeSafeArea(ctx: CanvasRenderingContext2D, width: number, height: number, lineColor: string) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = lineColor;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.strokeRect(
        width * SAFE_AREA_MARGIN,
        height * SAFE_AREA_MARGIN,
        width * (1 - 2 * SAFE_AREA_MARGIN),
        height * (1 - 2 * SAFE_AREA_MARGIN),
    );
    ctx.restore();
}

function drawDragOverlay(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    dragX: number,
    dragY: number,
    box: Box | undefined,
    width: number,
    height: number,
) {
    const computed = getComputedStyle(canvas);
    const accent = computed.getPropertyValue('--sy-accent').trim() || '#2f6feb';
    const line = computed.getPropertyValue('--sy-border').trim() || '#8a919a';
    const snapped = (value: number) => SNAP_TARGETS.some((target) => Math.abs(value - target) < 1e-6);

    strokeSafeArea(ctx, width, height, line);

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.85;
    for (const target of SNAP_TARGETS) {
        if (snapped(dragX) && Math.abs(dragX - target) < 1e-6) {
            ctx.beginPath();
            ctx.moveTo(target * width, 0);
            ctx.lineTo(target * width, height);
            ctx.stroke();
        }
        if (snapped(dragY) && Math.abs(dragY - target) < 1e-6) {
            ctx.beginPath();
            ctx.moveTo(0, target * height);
            ctx.lineTo(width, target * height);
            ctx.stroke();
        }
    }

    if (box) {
        ctx.setLineDash([3, 3]);
        ctx.globalAlpha = 1;
        ctx.strokeRect(box.left - 8, box.top - 8, box.width + 16, box.height + 16);
    }
    ctx.restore();

    const label = t('preview.dragReadout', { x: Math.round(dragX * 100), y: Math.round(dragY * 100) });
    const labelY = box ? box.top - 16 : dragY * height - 16;
    ctx.save();
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const metrics = ctx.measureText(label);
    const padX = 6;
    const padY = 4;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(dragX * width - metrics.width / 2 - padX, labelY - 14 - padY, metrics.width + padX * 2, 14 + padY);
    ctx.fillStyle = accent;
    ctx.fillText(label, dragX * width, labelY);
    ctx.restore();
}

function drawCue(
    ctx: CanvasRenderingContext2D,
    cue: Cue,
    style: TextStyle,
    tier: number,
    frame: number,
    fps: Project['fps'],
    width: number,
    height: number,
    positionOverride: { x: number; y: number } | undefined,
    boxesOut: Map<number, Box>,
) {
    const scale = height / 1080;
    const placementScale = placementFontScale(cue.placement);
    const fontSize = Math.max(1, style.fontSize * scale * placementScale * tierFontScale(tier));
    const marginV = style.marginV * scale;
    const marginH = 20 * scale;
    const outline = Math.max(0, style.outlineWidth * scale);

    // Mirrors ass.rs fade_glow: per type, the strongest effect wins. Fade and
    // zoom-pop transitions contribute their frame duration the same way.
    let fadeInMs = 0;
    let fadeOutMs = 0;
    let glow = 0;
    for (const effect of style.effects) {
        if (effect.type === 'fadeIn') fadeInMs = Math.max(fadeInMs, effect.ms);
        else if (effect.type === 'fadeOut') fadeOutMs = Math.max(fadeOutMs, effect.ms);
        else if (effect.type === 'glow') glow = Math.max(glow, effect.strength);
    }
    if (style.inTransition.kind === 'fade' || style.inTransition.kind === 'zoomPop') {
        fadeInMs = Math.max(fadeInMs, frameMs(fps, style.inTransition.durationFrames));
    }
    if (style.outTransition.kind === 'fade' || style.outTransition.kind === 'zoomPop') {
        fadeOutMs = Math.max(fadeOutMs, frameMs(fps, style.outTransition.durationFrames));
    }

    // ASS \fad semantics: linear alpha ramp over the first/last N cue ms.
    const cueMs = (cue.end - cue.start) * 1000;
    const elapsedMs = (toSeconds(fps, frame) - cue.start) * 1000;
    let alpha = 1;
    if (fadeInMs > 0) alpha = Math.min(alpha, elapsedMs / fadeInMs);
    if (fadeOutMs > 0) alpha = Math.min(alpha, (cueMs - elapsedMs) / fadeOutMs);

    // Motion effect timeline (shake/pop/wobble/karaoke/blink/word bounce/word
    // glow), one per cue.
    const motion = motionEffect(style.effects);
    const transform = transformAt(style.effects, elapsedMs, cueMs, fps);
    if (transform.alpha === 0) return;

    // Cue transitions (slide/wipe/zoom/typewriter), frame-quantized like ass.rs.
    const cueFrames = toFrame(fps, cue.end) - toFrame(fps, cue.start);
    const cueFrame = frame - toFrame(fps, cue.start);
    const trans = transitionAt(style.inTransition, style.outTransition, cueFrame, cueFrames, style.effects, cue.text);
    // AE-style static opacity composes multiplicatively, same as ass.rs opacity_alpha_tags.
    ctx.globalAlpha = Math.min(1, Math.max(0, alpha)) * transform.alpha * style.opacity;

    // Placement maps to the ASS alignment (lib/placement.ts); stacked tiers
    // offset away from it (bottom rows stack upward), one line height each.
    const align = placementAlignment(cue.placement, style.alignment);
    ctx.textAlign = align.endsWith('Left') ? 'left' : align.endsWith('Right') ? 'right' : 'center';
    ctx.textBaseline = align.startsWith('Top') ? 'top' : align.startsWith('Middle') ? 'middle' : 'bottom';
    // A position override replaces the alignment-derived anchor entirely (and
    // skips the overlap-tier offset, matching \pos emission in ass.rs).
    const tierDy = tierOffsetY(align, style.fontSize * scale * placementScale, tier);
    const x = positionOverride
        ? positionOverride.x * width
        : align.endsWith('Left')
          ? marginH
          : align.endsWith('Right')
            ? width - marginH
            : width / 2;
    const y = positionOverride
        ? positionOverride.y * height
        : (align.startsWith('Top') ? marginV : align.startsWith('Middle') ? height / 2 : height - marginV) + tierDy;

    ctx.save();
    if (trans.clip) {
        // Wipe band: full-height rect sweep (mirrors the ASS \clip rect).
        ctx.beginPath();
        ctx.rect(trans.clip.x1 * width, 0, (trans.clip.x2 - trans.clip.x1) * width, height);
        ctx.clip();
    }
    ctx.translate((transform.dx + trans.dx) * scale, (transform.dy + trans.dy) * scale);
    // AE-style static scale/rotation compose the same way as ass.rs
    // scale_pct/wobble_tags: static baseline times/plus the dynamic effect.
    const totalScale = transform.scale * trans.scale * style.scale;
    const rotation = transform.rotation + style.rotation;
    if (rotation !== 0 || totalScale !== 1) {
        ctx.translate(x, y);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(totalScale, totalScale);
        ctx.translate(-x, -y);
    }

    ctx.font = `${style.italic ? 'italic ' : ''}${style.bold ? '700' : '400'} ${fontSize}px ${style.fontFamily}`;

    const lines = cue.text.replace(/\r\n/g, '\n').split('\n');
    const lineHeight = fontSize * 1.2;
    // Hit-test box for drag pickup: the resting (pre-transform) text bounds,
    // in the same CSS-px space pointer events report. Shortcut: ignores
    // shake/wobble/rotation transforms, close enough to grab the cue by.
    const blockWidth = Math.max(...lines.map((line) => ctx.measureText(line).width), 0);
    const blockHeight = lineHeight * lines.length;
    const boxLeft = ctx.textAlign === 'left' ? x : ctx.textAlign === 'right' ? x - blockWidth : x - blockWidth / 2;
    const boxTop =
        ctx.textBaseline === 'top' ? y : ctx.textBaseline === 'middle' ? y - blockHeight / 2 : y - blockHeight;
    boxesOut.set(cue.id, { left: boxLeft, top: boxTop, width: blockWidth, height: blockHeight });
    const lineY = (index: number): number => {
        if (ctx.textBaseline === 'top') return y + index * lineHeight;
        if (ctx.textBaseline === 'bottom') return y - (lines.length - 1 - index) * lineHeight;
        return y + (index - (lines.length - 1) / 2) * lineHeight;
    };
    const karaokeLines = motion?.type === 'karaoke' ? karaokeWords(cue.text, elapsedMs, cueMs) : null;
    const bounceLines = motion?.type === 'wordBounce' ? wordBounceWords(cue.text, elapsedMs, cueMs, style.scale) : null;
    const glowLines = motion?.type === 'wordGlow' ? wordGlowWords(cue.text, elapsedMs, cueMs) : null;
    const typedWords = trans.hiddenWords;
    let wordOffset = 0;

    lines.forEach((line, index) => {
        const ly = lineY(index);
        if (karaokeLines) {
            drawKaraokeLine(ctx, karaokeLines[index] ?? [], x, ly, fontSize, style, outline, glow, scale);
        } else if (bounceLines) {
            drawBounceLine(ctx, bounceLines[index] ?? [], x, ly, style, outline, scale);
        } else if (glowLines) {
            drawGlowLine(ctx, glowLines[index] ?? [], x, ly, style, outline, scale);
        } else if (typedWords) {
            const words = line.split(/\s+/).filter(Boolean);
            const visible = words.map((_, word) => typedWords[wordOffset + word] ?? true);
            wordOffset += words.length;
            drawTypedLine(ctx, words, visible, x, ly, style, outline, glow, scale);
        } else {
            paintText(ctx, line, x, ly, style.primaryColor, style, outline, glow, scale);
        }
    });
    ctx.restore();
    ctx.globalAlpha = 1;
}

// Paints one text run the way libass composites it: back color as ASS shadow at
// outline/2 distance, outline stroke, then the fill.
function paintText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    fill: Rgba,
    style: TextStyle,
    outline: number,
    glow: number,
    scale: number,
) {
    if (outline > 0) {
        ctx.shadowColor = rgbaToCss(style.backColor);
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = outline / 2;
        ctx.shadowOffsetY = outline / 2;
        ctx.fillStyle = rgbaToCss(fill);
        ctx.fillText(text, x, y);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    }
    // shortcut: shadowBlur approximates ASS \blur at strength*10*scale; upgrade once export blur matches.
    if (glow > 0) {
        ctx.shadowColor = rgbaToCss(fill);
        ctx.shadowBlur = glow * 10 * scale;
        ctx.fillStyle = rgbaToCss(fill);
        ctx.fillText(text, x, y);
        ctx.shadowBlur = 0;
    }
    if (outline > 0) {
        ctx.lineWidth = outline * 2;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = rgbaToCss(style.outlineColor);
        ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = rgbaToCss(fill);
    ctx.fillText(text, x, y);
}

// Word-by-word \kf sweep: un-sung words render at half the primary alpha (the
// ASS SecondaryColour), the fill wipes left to right within each word.
function drawKaraokeLine(
    ctx: CanvasRenderingContext2D,
    words: KaraokeWord[],
    x: number,
    y: number,
    fontSize: number,
    style: TextStyle,
    outline: number,
    glow: number,
    scale: number,
) {
    if (words.length === 0) return;
    const dim: Rgba = { ...style.primaryColor, alpha: style.primaryColor.alpha / 2 };
    const space = ctx.measureText(' ').width;
    const widths = words.map((entry) => ctx.measureText(entry.word).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + space * (words.length - 1);
    const left = ctx.textAlign === 'left' ? x : ctx.textAlign === 'right' ? x - total : x - total / 2;

    ctx.save();
    ctx.textAlign = 'left';
    let cursor = left;
    words.forEach((entry, index) => {
        const width = widths[index];
        paintText(ctx, entry.word, cursor, y, dim, style, outline, glow, scale);
        if (entry.filled > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(cursor - 1, y - fontSize * 2, width * entry.filled + 2, fontSize * 4);
            ctx.clip();
            ctx.fillStyle = rgbaToCss(style.primaryColor);
            ctx.fillText(entry.word, cursor, y);
            ctx.restore();
        }
        cursor += width + space;
    });
    ctx.restore();
}

// Per-word pop-in: scale ramps start -> peak -> rest around each word's own
// bottom-center, matching ass.rs word_bounce_text's \fscx/\fscy ramps.
function drawBounceLine(
    ctx: CanvasRenderingContext2D,
    words: WordBounceWord[],
    x: number,
    y: number,
    style: TextStyle,
    outline: number,
    scale: number,
) {
    if (words.length === 0) return;
    const space = ctx.measureText(' ').width;
    const widths = words.map((entry) => ctx.measureText(entry.word).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + space * (words.length - 1);
    const left = ctx.textAlign === 'left' ? x : ctx.textAlign === 'right' ? x - total : x - total / 2;

    ctx.save();
    ctx.textAlign = 'left';
    let cursor = left;
    words.forEach((entry, index) => {
        const width = widths[index];
        const originX = cursor + width / 2;
        ctx.save();
        ctx.translate(originX, y);
        ctx.scale(entry.scale, entry.scale);
        ctx.translate(-originX, -y);
        paintText(ctx, entry.word, cursor, y, style.primaryColor, style, outline, 0, scale);
        ctx.restore();
        cursor += width + space;
    });
    ctx.restore();
}

// Per-word glow pulse: blur ramps 0 -> peak -> 0, matching ass.rs
// word_glow_text's \blur ramps. Reuses paintText's own glow/shadowBlur path.
function drawGlowLine(
    ctx: CanvasRenderingContext2D,
    words: WordGlowWord[],
    x: number,
    y: number,
    style: TextStyle,
    outline: number,
    scale: number,
) {
    if (words.length === 0) return;
    const space = ctx.measureText(' ').width;
    const widths = words.map((entry) => ctx.measureText(entry.word).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + space * (words.length - 1);
    const left = ctx.textAlign === 'left' ? x : ctx.textAlign === 'right' ? x - total : x - total / 2;

    ctx.save();
    ctx.textAlign = 'left';
    let cursor = left;
    words.forEach((entry, index) => {
        paintText(ctx, entry.word, cursor, y, style.primaryColor, style, outline, entry.blur, scale);
        cursor += widths[index] + space;
    });
    ctx.restore();
}

// Typewriter reveal/hide: hidden words paint nothing but keep their layout
// space, matching the ASS `{\alpha&HFF&}` syllables.
function drawTypedLine(
    ctx: CanvasRenderingContext2D,
    words: string[],
    visible: boolean[],
    x: number,
    y: number,
    style: TextStyle,
    outline: number,
    glow: number,
    scale: number,
) {
    if (words.length === 0) return;
    const space = ctx.measureText(' ').width;
    const widths = words.map((word) => ctx.measureText(word).width);
    const total = widths.reduce((sum, width) => sum + width, 0) + space * (words.length - 1);
    const left = ctx.textAlign === 'left' ? x : ctx.textAlign === 'right' ? x - total : x - total / 2;

    ctx.save();
    ctx.textAlign = 'left';
    let cursor = left;
    words.forEach((word, index) => {
        if (visible[index]) paintText(ctx, word, cursor, y, style.primaryColor, style, outline, glow, scale);
        cursor += widths[index] + space;
    });
    ctx.restore();
}
