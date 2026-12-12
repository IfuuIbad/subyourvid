import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type CSSProperties,
    type RefObject,
} from 'react';

import { useT } from '../../i18n';
import { btnPrimary, btnSecondary } from '../../lib/buttons';
import { frameMs, karaokeWords, motionEffect, transformAt, type KaraokeWord } from '../../../../lib/effects';
import { placementAlignment, placementFontScale, tierFontScale, tierOffsetY } from '../../../../lib/placement';
import { cueTiers, resolveCueStyle, speakerColorOf, speakerThemeOf } from '../../../../lib/speakers';
import { transitionAt } from '../../../../lib/transitions';
import { asF64, timecode, toFrame, toSeconds } from '../../../../lib/time';
import { rgbaToCss, type CueStyle, type Rgba, type TextStyle } from '../../../../lib/style';
import type { Speaker } from '../../../../lib/subtitle';
import type { Cue, Project } from '../../types/editor';

interface Props {
    project: Project;
    cues: Cue[];
    onFrame?: (frame: number, seconds: number) => void;
    /** External handle to the <video> so callers (cue list, timeline) can seek. */
    videoRef?: RefObject<HTMLVideoElement | null>;
    baseStyle: TextStyle;
    cueStyles: Record<number, CueStyle>;
    speakers?: Speaker[];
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
    { project, cues, onFrame, baseStyle, cueStyles, speakers, videoRef: externalVideoRef, className, style }: Props,
    ref,
) {
    const t = useT();
    const { fps } = project;
    const fallbackVideoRef = useRef<HTMLVideoElement>(null);
    const videoRef = externalVideoRef ?? fallbackVideoRef;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const frameInputRef = useRef<HTMLInputElement>(null);
    const onFrameRef = useRef(onFrame);
    const [playing, setPlaying] = useState(false);
    const [frame, setFrame] = useState(0);
    const [maxFrame, setMaxFrame] = useState<number | null>(null);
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
            drawOverlay(canvas, current, fps, cues, cueStyles, speakers, baseStyle);
            if (current !== lastFrame) {
                lastFrame = current;
                setFrame(current);
                onFrameRef.current?.(current, video.currentTime);
            }
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [fps, cues, cueStyles, speakers, baseStyle]);

    useEffect(() => {
        const input = frameInputRef.current;
        if (input && document.activeElement !== input) input.value = String(frame);
    }, [frame]);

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
        video.playbackRate = 1;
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

    const commitFrameInput = () => {
        const target = Number(frameInputRef.current?.value);
        if (Number.isFinite(target)) seekToFrame(Math.round(target));
    };

    return (
        <section className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`} style={style}>
            <header className="flex items-center justify-between border-b border-line px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('preview.title')}</h2>
                <span className="text-xs text-muted">{project.name}</span>
            </header>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-surface p-4">
                <div className="relative aspect-video h-full overflow-hidden rounded-sm border border-line bg-black">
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
                    <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                </div>
            </div>

            <div className="flex items-center gap-2 border-t border-line px-3 py-2">
                <button type="button" onClick={togglePlay} className={btnPrimary}>
                    <span aria-hidden>{playing ? '⏸' : '▶'}</span>
                    {playing ? t('preview.pause') : t('preview.play')}
                </button>
                <button
                    type="button"
                    onClick={() => seekToFrame(frame - 1)}
                    className={btnSecondary}
                    aria-label={t('preview.stepBack')}
                >
                    ‹ 1f
                </button>
                <button
                    type="button"
                    onClick={() => seekToFrame(frame + 1)}
                    className={btnSecondary}
                    aria-label={t('preview.stepForward')}
                >
                    1f ›
                </button>
                <label className="flex items-center gap-1 text-xs text-muted">
                    {t('preview.frameLabel')}
                    <input
                        ref={frameInputRef}
                        type="number"
                        min={0}
                        defaultValue={0}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') commitFrameInput();
                        }}
                        onBlur={commitFrameInput}
                        className="w-20 rounded-sm border border-line bg-surface px-2 py-1 text-xs tabular-nums text-ink"
                    />
                </label>
                <span className="text-xs tabular-nums text-muted">
                    {t('preview.readout', { timecode: timecode(fps, frame), frame })}
                </span>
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
) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    // Overlap tiers are static per cue (mirrors ass.rs `cue_tiers`).
    const tiers = cueTiers(
        cues.map((cue) => ({ id: cue.id, startFrame: toFrame(fps, cue.start), endFrame: toFrame(fps, cue.end) })),
    );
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
        drawCue(ctx, cue, style, tiers[cue.id] ?? 0, frame, fps, width, height);
    }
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

    // Motion effect timeline (shake/pop/wobble/karaoke/blink), one per cue.
    const motion = motionEffect(style.effects);
    const transform = transformAt(style.effects, elapsedMs, cueMs, fps);
    if (transform.alpha === 0) return;

    // Cue transitions (slide/wipe/zoom/typewriter), frame-quantized like ass.rs.
    const cueFrames = toFrame(fps, cue.end) - toFrame(fps, cue.start);
    const cueFrame = frame - toFrame(fps, cue.start);
    const trans = transitionAt(style.inTransition, style.outTransition, cueFrame, cueFrames, style.effects, cue.text);
    ctx.globalAlpha = Math.min(1, Math.max(0, alpha)) * transform.alpha;

    // Placement maps to the ASS alignment (lib/placement.ts); stacked tiers
    // offset away from it (bottom rows stack upward), one line height each.
    const align = placementAlignment(cue.placement, style.alignment);
    ctx.textAlign = align.endsWith('Left') ? 'left' : align.endsWith('Right') ? 'right' : 'center';
    ctx.textBaseline = align.startsWith('Top') ? 'top' : align.startsWith('Middle') ? 'middle' : 'bottom';
    const x = align.endsWith('Left') ? marginH : align.endsWith('Right') ? width - marginH : width / 2;
    const tierDy = tierOffsetY(align, style.fontSize * scale * placementScale, tier);
    const y = (align.startsWith('Top') ? marginV : align.startsWith('Middle') ? height / 2 : height - marginV) + tierDy;

    ctx.save();
    if (trans.clip) {
        // Wipe band: full-height rect sweep (mirrors the ASS \clip rect).
        ctx.beginPath();
        ctx.rect(trans.clip.x1 * width, 0, (trans.clip.x2 - trans.clip.x1) * width, height);
        ctx.clip();
    }
    ctx.translate((transform.dx + trans.dx) * scale, (transform.dy + trans.dy) * scale);
    const totalScale = transform.scale * trans.scale;
    if (transform.rotation !== 0 || totalScale !== 1) {
        ctx.translate(x, y);
        ctx.rotate((transform.rotation * Math.PI) / 180);
        ctx.scale(totalScale, totalScale);
        ctx.translate(-x, -y);
    }

    ctx.font = `${style.italic ? 'italic ' : ''}${style.bold ? '700' : '400'} ${fontSize}px ${style.fontFamily}`;

    const lines = cue.text.replace(/\r\n/g, '\n').split('\n');
    const lineHeight = fontSize * 1.2;
    const lineY = (index: number): number => {
        if (ctx.textBaseline === 'top') return y + index * lineHeight;
        if (ctx.textBaseline === 'bottom') return y - (lines.length - 1 - index) * lineHeight;
        return y + (index - (lines.length - 1) / 2) * lineHeight;
    };
    const karaokeLines = motion?.type === 'karaoke' ? karaokeWords(cue.text, elapsedMs, cueMs) : null;
    const typedWords = trans.hiddenWords;
    let wordOffset = 0;

    lines.forEach((line, index) => {
        const ly = lineY(index);
        if (karaokeLines) {
            drawKaraokeLine(ctx, karaokeLines[index] ?? [], x, ly, fontSize, style, outline, glow, scale);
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
