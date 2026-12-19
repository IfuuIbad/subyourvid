import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

import { TemplatesSection } from './TemplatesSection';
import { useT, type MessageKey } from '../../i18n';
import { readOpenSections, saveOpenSections, type SectionId } from '../../lib/propertiesSections';
import type { ImportedCue } from '../../lib/subtitleImport';
import type { StyleScope } from '../../lib/styleScope';
import { karaokeWords, motionEffect, transformAt, wordBounceWords, wordGlowWords } from '../../../../lib/effects';
import { PLACEMENTS } from '../../../../lib/placement';
import type { Speaker } from '../../../../lib/subtitle';
import type { Fps } from '../../../../lib/time';
import {
    builtinPresets,
    isCueStyleEmpty,
    resolve,
    rgbaFromHex,
    rgbaToCss,
    rgbaToHex,
    type Alignment,
    type CuePlacement,
    type CueStyle,
    type Effect,
    type Rgba,
    type StylePreset,
    type TextStyle,
    type Transition,
    type TransitionKind,
} from '../../../../lib/style';

export interface SegmentReadout {
    sourceIn: string;
    sourceOut: string;
    duration: string;
    outputRange: string;
}

interface Props {
    scope: StyleScope;
    onScopeChange: (scope: StyleScope) => void;
    baseStyle: TextStyle;
    onBaseChange: (style: TextStyle) => void;
    cueStyle: CueStyle | undefined;
    onCueChange: (style: CueStyle) => void;
    /** Theme apply (preset/template): per-cue merge, speaker merge, or the confirm-all batch. */
    onApplyTheme: (style: TextStyle) => void;
    onImportCues: (cues: ImportedCue[]) => void;
    speakers: Speaker[];
    /** Selected cue's speaker/placement; undefined = no cue selected. */
    selectedCue?: { speakerId?: number; placement?: CuePlacement };
    onCueSpeaker: (speakerId: number | undefined) => void;
    onCuePlacement: (placement: CuePlacement) => void;
    /** Speaker targeted by the 'speaker' scope; null until one is chosen. */
    editingSpeakerId?: number | null;
    /** Scope button / SpeakersDialog "Gaya" jump: target this speaker's theme. */
    onEditSpeaker: (speakerId: number) => void;
    onSpeakerThemeChange: (style: CueStyle) => void;
    segmentReadout?: SegmentReadout;
    className?: string;
    style?: CSSProperties;
}

const fonts = ['Arial', 'Impact', 'Instrument Sans', 'Instrument Serif', 'Inter', 'Roboto'];

// Numpad layout: 7-8-9 top row, 4-5-6 middle, 1-2-3 bottom (ASS `an` values).
const alignmentGrid: Alignment[] = [
    'TopLeft',
    'TopCenter',
    'TopRight',
    'MiddleLeft',
    'MiddleCenter',
    'MiddleRight',
    'BottomLeft',
    'BottomCenter',
    'BottomRight',
];

const effectDefaults: Record<Effect['type'], Effect> = {
    fadeIn: { type: 'fadeIn', ms: 200 },
    fadeOut: { type: 'fadeOut', ms: 200 },
    glow: { type: 'glow', strength: 1.5 },
    shake: { type: 'shake', intensity: 1 },
    pop: { type: 'pop' },
    wobble: { type: 'wobble' },
    karaoke: { type: 'karaoke' },
    blink: { type: 'blink' },
    wordBounce: { type: 'wordBounce' },
    wordGlow: { type: 'wordGlow' },
};

// Animated effects: exactly one per cue (matches the Rust renderer).
const motionTypes: ReadonlyArray<Effect['type']> = [
    'shake',
    'pop',
    'wobble',
    'karaoke',
    'blink',
    'wordBounce',
    'wordGlow',
];

const transitionKinds: readonly TransitionKind[] = [
    'none',
    'fade',
    'slideUp',
    'slideDown',
    'wipeLeft',
    'zoomPop',
    'typewriter',
];

const chipInputClass = 'w-16 rounded-sm border border-line bg-surface px-1 py-0.5 text-xs text-ink';
// Compact inline row (artifact's 28px label+control pill) used by Teks/Posisi fields.
const fieldRowClass = 'flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-sm border border-line bg-surface-2 px-2';
const fieldLabelClass = 'shrink-0 text-xs font-medium text-muted';
const fieldInputClass = 'w-full min-w-0 border-0 bg-transparent p-0 text-right text-xs text-ink focus:outline-none';
const fieldUnitClass = 'shrink-0 text-xs text-muted';

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function numberOr(value: number, fallback: number): number {
    return Number.isFinite(value) ? value : fallback;
}

/** Rounds a ratio*100 readout to one decimal, dropping float noise. */
function trimPercent(value: number): number {
    return Math.round(value * 10) / 10;
}

/** Small always-on marker of which scope the section's applies target. */
function ScopeEcho({ scope }: { scope: StyleScope }) {
    const t = useT();
    const key =
        scope === 'cue'
            ? 'properties.scope.cue'
            : scope === 'speaker'
              ? 'properties.scope.speaker'
              : 'properties.scope.base';
    return (
        <span data-scope-echo className="font-normal tracking-normal text-accent normal-case">
            {t(key)}
        </span>
    );
}

/**
 * Collapsible panel group; open state persists per-browser via `lib/propertiesSections`.
 * `open` only seeds the initial render — after that the browser owns it natively.
 * Re-deriving it from React state on every render would fight the DOM: current
 * Chromium fires `toggle` on *any* assignment to `.open` (not just user clicks),
 * so a controlled `open` prop re-applied each commit loops forever.
 */
function Section({
    id,
    title,
    echo,
    defaultOpen,
    children,
}: {
    id: SectionId;
    title: string;
    echo?: StyleScope;
    defaultOpen: boolean;
    children: ReactNode;
}) {
    const onToggle = (event: { currentTarget: HTMLDetailsElement }) => {
        const open = readOpenSections();
        if (event.currentTarget.open) open.add(id);
        else open.delete(id);
        saveOpenSections(open);
    };
    return (
        <details data-section={id} open={defaultOpen} onToggle={onToggle} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium tracking-wide text-muted uppercase marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-1.5">
                    <span aria-hidden className="inline-block transition-transform group-open:rotate-90">
                        ▸
                    </span>
                    {title}
                </span>
                {echo && <ScopeEcho scope={echo} />}
            </summary>
            <div className="mt-2">{children}</div>
        </details>
    );
}

/** 3x3 dot grid mirroring the selected ASS `\an` position; digits stay for a11y only. */
function AlignmentDot({ entry }: { entry: Alignment }) {
    const row = entry.startsWith('Top') ? 0 : entry.startsWith('Middle') ? 1 : 2;
    const col = entry.endsWith('Left') ? 0 : entry.endsWith('Center') ? 1 : 2;
    return (
        <span aria-hidden className="grid h-4 w-4 grid-cols-3 grid-rows-3 gap-0.5">
            {Array.from({ length: 9 }, (_, index) => (
                <span key={index} className={`rounded-full ${index === row * 3 + col ? 'bg-ink' : 'bg-line'}`} />
            ))}
        </span>
    );
}

const PREVIEW_FPS: Fps = { numerator: 30, denominator: 1 };
const PREVIEW_CUE_MS = 1200;
const PREVIEW_TEXT = 'Aa';

export function PresetChip({
    preset,
    onApply,
    selected,
}: {
    preset: StylePreset;
    onApply: () => void;
    selected?: boolean;
}) {
    const t = useT();
    const [hovering, setHovering] = useState(false);
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (!hovering) return;
        let raf = 0;
        const start = performance.now();
        const loop = (now: number) => {
            setElapsed((now - start) % PREVIEW_CUE_MS);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [hovering]);

    const { style } = preset;
    const transform = transformAt(style.effects, elapsed, PREVIEW_CUE_MS, PREVIEW_FPS);
    // Fades are not part of transformAt (ASS \fad), so the chip ramps opacity itself.
    const fade = style.effects.reduce((opacity, effect) => {
        if (effect.type === 'fadeIn' && elapsed < effect.ms) {
            return Math.min(opacity, elapsed / Math.max(effect.ms, 1));
        }
        if (effect.type === 'fadeOut' && elapsed > PREVIEW_CUE_MS - effect.ms) {
            return Math.min(opacity, (PREVIEW_CUE_MS - elapsed) / Math.max(effect.ms, 1));
        }
        return opacity;
    }, 1);
    const motion = motionEffect(style.effects);
    const karaoke = motion?.type === 'karaoke' ? karaokeWords(PREVIEW_TEXT, elapsed, PREVIEW_CUE_MS)[0] : null;
    const bounceWord =
        motion?.type === 'wordBounce' ? wordBounceWords(PREVIEW_TEXT, elapsed, PREVIEW_CUE_MS, 1)[0][0] : null;
    const glowWord = motion?.type === 'wordGlow' ? wordGlowWords(PREVIEW_TEXT, elapsed, PREVIEW_CUE_MS)[0][0] : null;

    return (
        <button
            type="button"
            data-preset={preset.id}
            title={t(`preset.${preset.id}.desc` as MessageKey)}
            onClick={onApply}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => {
                setHovering(false);
                setElapsed(0);
            }}
            className={`flex flex-col gap-1 border px-2 py-1.5 text-left hover:border-accent ${
                selected ? 'border-accent ring-1 ring-accent' : 'border-line'
            }`}
        >
            <span
                aria-hidden
                className="flex h-7 items-center justify-center overflow-hidden rounded-sm bg-surface"
                style={{ opacity: transform.alpha * fade }}
            >
                <span
                    style={{
                        fontFamily: style.fontFamily,
                        fontSize: 15,
                        fontWeight: style.bold ? 700 : 400,
                        fontStyle: style.italic ? 'italic' : undefined,
                        color: rgbaToCss(style.primaryColor),
                        // Chip keeps raw effect px (no 1080 scaling) so motion is visible at preview size.
                        transform: `translate(${transform.dx}px, ${transform.dy}px) scale(${transform.scale * (bounceWord?.scale ?? 1)}) rotate(${transform.rotation}deg)`,
                        textShadow:
                            glowWord && glowWord.blur > 0 ? `0 0 ${glowWord.blur * 2}px currentColor` : undefined,
                        WebkitTextStroke: `${Math.max(0.4, style.outlineWidth * 0.3)}px ${rgbaToCss(style.outlineColor)}`,
                    }}
                >
                    {karaoke ? (
                        <span
                            style={{
                                position: 'relative',
                                color: rgbaToCss({ ...style.primaryColor, alpha: style.primaryColor.alpha / 2 }),
                            }}
                        >
                            {PREVIEW_TEXT}
                            <span
                                style={{
                                    position: 'absolute',
                                    left: 0,
                                    top: 0,
                                    width: `${karaoke[0].filled * 100}%`,
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    color: rgbaToCss(style.primaryColor),
                                }}
                            >
                                {PREVIEW_TEXT}
                            </span>
                        </span>
                    ) : (
                        PREVIEW_TEXT
                    )}
                </span>
            </span>
            <span className="truncate text-xs text-muted">{t(`preset.${preset.id}` as MessageKey)}</span>
        </button>
    );
}

interface ColorFieldProps {
    label: string;
    value: Rgba;
    onChange: (color: Rgba) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
    const t = useT();
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted">{label}</span>
            <div className="flex items-center gap-1.5">
                <span
                    aria-hidden
                    data-alpha-preview
                    className="h-6 w-6 shrink-0 rounded-sm border border-line"
                    style={{
                        backgroundImage:
                            'linear-gradient(45deg, #808080 25%, transparent 25%, transparent 75%, #808080 75%), linear-gradient(45deg, #808080 25%, transparent 25%, transparent 75%, #808080 75%)',
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 4px 4px',
                    }}
                >
                    <span className="block h-full w-full rounded-sm" style={{ backgroundColor: rgbaToCss(value) }} />
                </span>
                <input
                    type="color"
                    aria-label={label}
                    value={rgbaToHex({ ...value, alpha: 255 }).slice(0, 7)}
                    onChange={(event) => {
                        const parsed = rgbaFromHex(event.target.value);
                        if (parsed) onChange({ ...parsed, alpha: value.alpha });
                    }}
                    className="h-6 w-9 cursor-pointer rounded-sm border border-line bg-surface"
                />
                <label className="flex items-center gap-1 text-[10px] text-muted">
                    {t('properties.alpha')}
                    <input
                        type="number"
                        min={0}
                        max={255}
                        aria-label={`${label} ${t('properties.alpha')}`}
                        value={value.alpha}
                        onChange={(event) =>
                            onChange({
                                ...value,
                                alpha: clamp(numberOr(Number(event.target.value), value.alpha), 0, 255),
                            })
                        }
                        className="w-14 rounded-sm border border-line bg-surface px-1 py-0.5 text-xs text-ink"
                    />
                </label>
            </div>
        </div>
    );
}

export function PropertiesPanel({
    scope,
    onScopeChange,
    baseStyle,
    onBaseChange,
    cueStyle,
    onCueChange,
    onApplyTheme,
    onImportCues,
    speakers,
    selectedCue,
    onCueSpeaker,
    onCuePlacement,
    editingSpeakerId,
    onEditSpeaker,
    onSpeakerThemeChange,
    segmentReadout,
    className,
    style,
}: Props) {
    const t = useT();
    // Read once: seeds each <details>'s initial open/closed state. The browser
    // owns it natively after that (see Section's onToggle for why).
    const [initialOpen] = useState(() => readOpenSections());
    // Gaya is the artifact's default active tab (aria-selected="true" on first load).
    const [activeTab, setActiveTab] = useState<'style' | 'effects' | 'transform'>('style');
    const cueMode = scope === 'cue';
    const speakerMode = scope === 'speaker';
    const editingSpeaker = speakers.find((speaker) => speaker.id === editingSpeakerId);
    const speakerTheme = editingSpeaker?.theme;
    const resolved = resolve(speakerMode ? speakerTheme : cueMode ? cueStyle : undefined, baseStyle);
    const patch = (fields: Partial<TextStyle>) => {
        if (speakerMode) {
            if (editingSpeaker) onSpeakerThemeChange({ ...speakerTheme, ...fields });
        } else if (cueMode) onCueChange({ ...cueStyle, ...fields });
        else onBaseChange({ ...baseStyle, ...fields });
    };

    const effectOf = <T extends Effect['type']>(type: T) =>
        resolved.effects.find((entry) => entry.type === type) as Extract<Effect, { type: T }> | undefined;
    const toggleEffect = (type: Effect['type']) => {
        const has = resolved.effects.some((entry) => entry.type === type);
        const effects = has
            ? resolved.effects.filter((entry) => entry.type !== type)
            : [...resolved.effects, effectDefaults[type]];
        patch({ effects });
    };
    const toggleMotion = (type: Effect['type']) => {
        const has = resolved.effects.some((entry) => entry.type === type);
        const rest = resolved.effects.filter((entry) => !motionTypes.includes(entry.type));
        patch({ effects: has ? rest : [...rest, effectDefaults[type]] });
    };
    const setTransition = (side: 'in' | 'out', kind: TransitionKind) => {
        const current = side === 'in' ? resolved.inTransition : resolved.outTransition;
        const value: Transition = { kind, durationFrames: current.durationFrames };
        patch(side === 'in' ? { inTransition: value } : { outTransition: value });
    };
    const setTransitionFrames = (side: 'in' | 'out', durationFrames: number) => {
        const current = side === 'in' ? resolved.inTransition : resolved.outTransition;
        const value: Transition = { kind: current.kind, durationFrames };
        patch(side === 'in' ? { inTransition: value } : { outTransition: value });
    };

    return (
        <section className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`} style={style}>
            <header className="border-b border-line px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.title')}</h2>
            </header>

            {/* Persistent scope strip: the scope control governs every style/effect/preset apply. */}
            <div className="space-y-2 border-b border-line px-3 py-2">
                <h3 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.scope')}</h3>
                <div className="flex gap-1" data-scope-toggle>
                    <button
                        type="button"
                        data-scope="cue"
                        onClick={() => onScopeChange('cue')}
                        className={`flex-1 border border-line px-2 py-1 text-xs ${cueMode ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                    >
                        {t('properties.scope.cue')}
                    </button>
                    <button
                        type="button"
                        data-scope="speaker"
                        disabled={selectedCue?.speakerId === undefined}
                        title={selectedCue?.speakerId === undefined ? t('properties.scope.speakerDisabled') : undefined}
                        onClick={() => selectedCue?.speakerId !== undefined && onEditSpeaker(selectedCue.speakerId)}
                        className={`flex-1 border border-line px-2 py-1 text-xs disabled:opacity-40 ${speakerMode ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                    >
                        {t('properties.scope.speaker')}
                    </button>
                    <button
                        type="button"
                        data-scope="base"
                        onClick={() => onScopeChange('base')}
                        className={`flex-1 border border-line px-2 py-1 text-xs ${scope === 'base' ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                    >
                        {t('properties.scope.base')}
                    </button>
                </div>
                <div
                    data-scope-banner
                    className="flex items-center gap-1.5 rounded-sm border border-line px-2 py-1 text-xs"
                    style={speakerMode && editingSpeaker ? { borderColor: editingSpeaker.color } : undefined}
                >
                    {speakerMode && editingSpeaker ? (
                        <>
                            <span
                                aria-hidden
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: editingSpeaker.color }}
                            />
                            <span className="truncate text-ink">
                                {t('properties.editing.speaker', { name: editingSpeaker.name })}
                            </span>
                        </>
                    ) : (
                        <span className="text-muted">
                            {t(cueMode ? 'properties.editing.cue' : 'properties.editing.base')}
                        </span>
                    )}
                </div>
                {cueMode && (
                    <button
                        type="button"
                        data-scope-clear
                        disabled={isCueStyleEmpty(cueStyle)}
                        onClick={() => onCueChange({})}
                        className="w-full border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-40"
                    >
                        {t('properties.scope.clear')}
                    </button>
                )}
                <p className="text-[10px] leading-tight text-muted/80">{t('properties.scope.hint')}</p>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
                {selectedCue && (
                    <Section id="cueProps" title={t('properties.cueProps')} defaultOpen={initialOpen.has('cueProps')}>
                        <div>
                            <span className="text-xs text-muted">{t('properties.speaker')}</span>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                                {speakers.map((speaker) => {
                                    const pressed = selectedCue.speakerId === speaker.id;
                                    return (
                                        <button
                                            key={speaker.id}
                                            type="button"
                                            data-speaker-chip={speaker.id}
                                            aria-pressed={pressed}
                                            onClick={() => onCueSpeaker(pressed ? undefined : speaker.id)}
                                            className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                pressed
                                                    ? 'border-accent bg-accent/15 text-ink'
                                                    : 'border-line text-muted hover:text-ink'
                                            }`}
                                        >
                                            <span
                                                aria-hidden
                                                className="h-3.5 w-3.5 shrink-0 rounded-full"
                                                style={{ backgroundColor: speaker.color }}
                                            />
                                            {speaker.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="mt-2">
                            <span className="text-xs text-muted">{t('properties.placement')}</span>
                            <div className="mt-1 flex flex-wrap gap-1" data-placement-picker>
                                {PLACEMENTS.map((placement) => {
                                    // Absent placement displays as 'center' (the stamped default).
                                    const active = (selectedCue.placement ?? 'center') === placement;
                                    return (
                                        <button
                                            key={placement}
                                            type="button"
                                            data-placement={placement}
                                            onClick={() => onCuePlacement(placement)}
                                            title={t(`placement.${placement}` as MessageKey)}
                                            className={`border border-line px-1.5 py-1 text-[10px] ${
                                                active ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'
                                            }`}
                                        >
                                            {t(`placement.${placement}` as MessageKey)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </Section>
                )}
                {segmentReadout && (
                    <Section id="segment" title={t('properties.segment')} defaultOpen={initialOpen.has('segment')}>
                        <dl className="space-y-1 text-xs">
                            {(
                                [
                                    ['properties.segment.sourceIn', segmentReadout.sourceIn],
                                    ['properties.segment.sourceOut', segmentReadout.sourceOut],
                                    ['properties.segment.duration', segmentReadout.duration],
                                    ['properties.segment.outputRange', segmentReadout.outputRange],
                                ] as const
                            ).map(([label, value]) => (
                                <div key={label} className="flex justify-between gap-2">
                                    <dt className="text-muted">{t(label)}</dt>
                                    <dd className="tabular-nums text-ink">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </Section>
                )}
                <div role="tablist" aria-label={t('properties.title')} className="flex gap-3 border-b border-line">
                    {(
                        [
                            ['style', 'properties.style'],
                            ['effects', 'properties.effects'],
                            ['transform', 'properties.tab.transform'],
                        ] as const
                    ).map(([id, key]) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            id={`properties-tab-${id}`}
                            aria-selected={activeTab === id}
                            aria-controls={`properties-tabpanel-${id}`}
                            onClick={() => setActiveTab(id)}
                            className={`-mb-px border-b-2 px-1 pb-2 text-xs font-medium ${
                                activeTab === id
                                    ? 'border-accent text-ink'
                                    : 'border-transparent text-muted hover:text-ink'
                            }`}
                        >
                            {t(key)}
                        </button>
                    ))}
                </div>

                <div
                    role="tabpanel"
                    id="properties-tabpanel-style"
                    aria-labelledby="properties-tab-style"
                    hidden={activeTab !== 'style'}
                    className="space-y-4"
                >
                    <Section
                        id="style"
                        title={t('properties.style')}
                        echo={scope}
                        defaultOpen={initialOpen.has('style')}
                    >
                        <div className="space-y-2">
                            <div>
                                <span className="text-xs text-muted">{t('properties.preset')}</span>
                                <div className="mt-1 grid grid-cols-2 gap-1">
                                    {builtinPresets().map((preset) => (
                                        <PresetChip
                                            key={preset.id}
                                            preset={preset}
                                            onApply={() => onApplyTheme(preset.style)}
                                        />
                                    ))}
                                </div>
                            </div>
                            <label className={fieldRowClass}>
                                <span className={fieldLabelClass}>{t('properties.font')}</span>
                                <select
                                    value={resolved.fontFamily}
                                    onChange={(event) => patch({ fontFamily: event.target.value })}
                                    className={`${fieldInputClass} text-left`}
                                >
                                    {fonts.map((entry) => (
                                        <option key={entry} value={entry}>
                                            {entry}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <div className="flex flex-col gap-1.5">
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.size')}</span>
                                    <input
                                        type="number"
                                        min={8}
                                        max={200}
                                        value={resolved.fontSize}
                                        onChange={(event) =>
                                            patch({
                                                fontSize: clamp(
                                                    numberOr(Number(event.target.value), resolved.fontSize),
                                                    8,
                                                    200,
                                                ),
                                            })
                                        }
                                        className={fieldInputClass}
                                    />
                                </label>
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.outline')}</span>
                                    <input
                                        type="number"
                                        min={0}
                                        max={20}
                                        step={0.5}
                                        value={resolved.outlineWidth}
                                        onChange={(event) =>
                                            patch({
                                                outlineWidth: clamp(
                                                    numberOr(Number(event.target.value), resolved.outlineWidth),
                                                    0,
                                                    20,
                                                ),
                                            })
                                        }
                                        className={fieldInputClass}
                                    />
                                    <span className={fieldUnitClass}>px</span>
                                </label>
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.margin')}</span>
                                    <input
                                        type="number"
                                        min={0}
                                        max={540}
                                        value={resolved.marginV}
                                        onChange={(event) =>
                                            patch({
                                                marginV: clamp(
                                                    numberOr(Number(event.target.value), resolved.marginV),
                                                    0,
                                                    540,
                                                ),
                                            })
                                        }
                                        className={fieldInputClass}
                                    />
                                </label>
                            </div>
                            <div className="flex gap-1">
                                <button
                                    type="button"
                                    onClick={() => patch({ bold: !resolved.bold })}
                                    className={`flex-1 border border-line px-2 py-1 text-xs font-semibold ${resolved.bold ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                                >
                                    {t('properties.bold')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => patch({ italic: !resolved.italic })}
                                    className={`flex-1 border border-line px-2 py-1 text-xs italic ${resolved.italic ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                                >
                                    {t('properties.italic')}
                                </button>
                            </div>
                        </div>
                    </Section>

                    <Section
                        id="templates"
                        title={t('template.title')}
                        echo={scope === 'base' ? 'base' : 'cue'}
                        defaultOpen={initialOpen.has('templates')}
                    >
                        <TemplatesSection
                            scope={scope === 'base' ? 'base' : 'cue'}
                            resolved={resolved}
                            onImportCues={onImportCues}
                            onApply={onApplyTheme}
                        />
                    </Section>

                    <Section
                        id="colors"
                        title={t('properties.colors')}
                        echo={scope}
                        defaultOpen={initialOpen.has('colors')}
                    >
                        <div className="space-y-2">
                            <ColorField
                                label={t('properties.color.primary')}
                                value={resolved.primaryColor}
                                onChange={(primaryColor) => patch({ primaryColor })}
                            />
                            <ColorField
                                label={t('properties.color.outline')}
                                value={resolved.outlineColor}
                                onChange={(outlineColor) => patch({ outlineColor })}
                            />
                            <ColorField
                                label={t('properties.color.back')}
                                value={resolved.backColor}
                                onChange={(backColor) => patch({ backColor })}
                            />
                        </div>
                    </Section>

                    <Section
                        id="align"
                        title={t('properties.align')}
                        echo={scope}
                        defaultOpen={initialOpen.has('align')}
                    >
                        <div className="grid w-24 grid-cols-3" data-alignment-picker>
                            {alignmentGrid.map((entry, index) => (
                                <button
                                    key={entry}
                                    type="button"
                                    data-align={entry}
                                    aria-label={t(`properties.align.${entry}`)}
                                    title={t(`properties.align.${entry}`)}
                                    onClick={() => patch({ alignment: entry })}
                                    className={`flex items-center justify-center border border-line py-1.5 ${resolved.alignment === entry ? 'bg-accent/15' : 'hover:bg-surface'} ${
                                        index % 3 === 0 ? 'rounded-l-sm' : ''
                                    } ${index % 3 === 2 ? 'rounded-r-sm' : ''} ${index < 3 ? 'rounded-t-sm' : ''} ${index > 5 ? 'rounded-b-sm' : ''}`}
                                >
                                    <AlignmentDot entry={entry} />
                                </button>
                            ))}
                        </div>
                    </Section>

                    <Section
                        id="position"
                        title={t('properties.position')}
                        echo={scope}
                        defaultOpen={initialOpen.has('position')}
                    >
                        <div className="space-y-2">
                            <div className="flex gap-2">
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.position.x')}</span>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={resolved.position ? trimPercent(resolved.position.x * 100) : ''}
                                        placeholder="auto"
                                        onChange={(event) => {
                                            const percent = clamp(numberOr(Number(event.target.value), 50), 0, 100);
                                            const current = resolved.position ?? { x: 0.5, y: 0.5 };
                                            patch({ position: { ...current, x: percent / 100 } });
                                        }}
                                        className={fieldInputClass}
                                    />
                                </label>
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.position.y')}</span>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={0.1}
                                        value={resolved.position ? trimPercent(resolved.position.y * 100) : ''}
                                        placeholder="auto"
                                        onChange={(event) => {
                                            const percent = clamp(numberOr(Number(event.target.value), 50), 0, 100);
                                            const current = resolved.position ?? { x: 0.5, y: 0.5 };
                                            patch({ position: { ...current, y: percent / 100 } });
                                        }}
                                        className={fieldInputClass}
                                    />
                                </label>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.transform.scale')}</span>
                                    <input
                                        type="number"
                                        min={10}
                                        max={400}
                                        step={1}
                                        aria-label={t('properties.transform.scale')}
                                        value={trimPercent(resolved.scale * 100)}
                                        onChange={(event) => {
                                            // Floor-clamping on every keystroke (as the upper bound does) would snap
                                            // a value like "140" to 10 as soon as the first digit lands, corrupting
                                            // the rest of the typed digits. Only the ceiling is safe to enforce live.
                                            const percent = Math.min(numberOr(Number(event.target.value), 100), 400);
                                            patch({ scale: percent / 100 });
                                        }}
                                        onBlur={(event) => {
                                            const percent = clamp(numberOr(Number(event.target.value), 100), 10, 400);
                                            patch({ scale: percent / 100 });
                                        }}
                                        className={fieldInputClass}
                                    />
                                </label>
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.transform.rotation')}</span>
                                    <input
                                        type="number"
                                        min={-180}
                                        max={180}
                                        step={1}
                                        aria-label={t('properties.transform.rotation')}
                                        value={trimPercent(resolved.rotation)}
                                        onChange={(event) => {
                                            const degrees = clamp(numberOr(Number(event.target.value), 0), -180, 180);
                                            patch({ rotation: degrees });
                                        }}
                                        className={fieldInputClass}
                                    />
                                </label>
                                <label className={fieldRowClass}>
                                    <span className={fieldLabelClass}>{t('properties.transform.opacity')}</span>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={1}
                                        aria-label={t('properties.transform.opacity')}
                                        value={trimPercent(resolved.opacity * 100)}
                                        onChange={(event) => {
                                            const percent = clamp(numberOr(Number(event.target.value), 100), 0, 100);
                                            patch({ opacity: percent / 100 });
                                        }}
                                        className={fieldInputClass}
                                    />
                                </label>
                            </div>
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    data-transform-reset
                                    disabled={resolved.scale === 1 && resolved.rotation === 0 && resolved.opacity === 1}
                                    onClick={() => patch({ scale: undefined, rotation: undefined, opacity: undefined })}
                                    className="border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-40"
                                >
                                    {t('properties.transform.reset')}
                                </button>
                                <button
                                    type="button"
                                    data-position-reset
                                    disabled={!resolved.position}
                                    onClick={() => patch({ position: undefined })}
                                    className="border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-40"
                                >
                                    {t('properties.position.reset')}
                                </button>
                            </div>
                        </div>
                    </Section>
                </div>

                <div
                    role="tabpanel"
                    id="properties-tabpanel-transform"
                    aria-labelledby="properties-tab-transform"
                    hidden={activeTab !== 'transform'}
                    className="space-y-4"
                >
                    <Section
                        id="transitions"
                        title={t('properties.transitions')}
                        echo={scope}
                        defaultOpen={initialOpen.has('transitions')}
                    >
                        <div className="space-y-2">
                            {(['in', 'out'] as const).map((side) => {
                                const current = side === 'in' ? resolved.inTransition : resolved.outTransition;
                                const label = t(
                                    side === 'in' ? 'properties.transition.in' : 'properties.transition.out',
                                );
                                return (
                                    <div key={side} className="flex items-center justify-between gap-2">
                                        <label className="flex items-center gap-1 text-xs text-muted">
                                            {label}
                                            <select
                                                aria-label={label}
                                                data-transition={side}
                                                value={current.kind}
                                                onChange={(event) =>
                                                    setTransition(side, event.target.value as TransitionKind)
                                                }
                                                className={`${chipInputClass} w-24`}
                                            >
                                                {transitionKinds.map((kind) => (
                                                    <option key={kind} value={kind}>
                                                        {t(`properties.transition.${kind}` as MessageKey)}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        {current.kind !== 'none' && (
                                            <label className="flex items-center gap-1 text-[10px] text-muted">
                                                {t('properties.transition.frames')}
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={60}
                                                    aria-label={`${label} ${t('properties.transition.frames')}`}
                                                    value={current.durationFrames}
                                                    onChange={(event) =>
                                                        setTransitionFrames(
                                                            side,
                                                            clamp(
                                                                numberOr(
                                                                    Number(event.target.value),
                                                                    current.durationFrames,
                                                                ),
                                                                1,
                                                                60,
                                                            ),
                                                        )
                                                    }
                                                    className={chipInputClass}
                                                />
                                            </label>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </Section>
                </div>

                <div
                    role="tabpanel"
                    id="properties-tabpanel-effects"
                    aria-labelledby="properties-tab-effects"
                    hidden={activeTab !== 'effects'}
                    className="space-y-4"
                >
                    <Section
                        id="effects"
                        title={t('properties.effects')}
                        echo={scope}
                        defaultOpen={initialOpen.has('effects')}
                    >
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleEffect('fadeIn')}
                                    className={`rounded-sm border px-2 py-1 text-xs ${effectOf('fadeIn') ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'}`}
                                >
                                    {t('properties.effect.fadeIn')}
                                </button>
                                {effectOf('fadeIn') && (
                                    <label className="flex items-center gap-1 text-[10px] text-muted">
                                        {t('properties.effect.ms')}
                                        <input
                                            type="number"
                                            min={0}
                                            max={10000}
                                            aria-label={t('properties.effect.fadeIn')}
                                            value={effectOf('fadeIn')?.ms ?? 0}
                                            onChange={(event) =>
                                                patch({
                                                    effects: resolved.effects.map((entry) =>
                                                        entry.type === 'fadeIn'
                                                            ? {
                                                                  ...entry,
                                                                  ms: clamp(
                                                                      numberOr(Number(event.target.value), entry.ms),
                                                                      0,
                                                                      10000,
                                                                  ),
                                                              }
                                                            : entry,
                                                    ),
                                                })
                                            }
                                            className={chipInputClass}
                                        />
                                    </label>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleEffect('fadeOut')}
                                    className={`rounded-sm border px-2 py-1 text-xs ${effectOf('fadeOut') ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'}`}
                                >
                                    {t('properties.effect.fadeOut')}
                                </button>
                                {effectOf('fadeOut') && (
                                    <label className="flex items-center gap-1 text-[10px] text-muted">
                                        {t('properties.effect.ms')}
                                        <input
                                            type="number"
                                            min={0}
                                            max={10000}
                                            aria-label={t('properties.effect.fadeOut')}
                                            value={effectOf('fadeOut')?.ms ?? 0}
                                            onChange={(event) =>
                                                patch({
                                                    effects: resolved.effects.map((entry) =>
                                                        entry.type === 'fadeOut'
                                                            ? {
                                                                  ...entry,
                                                                  ms: clamp(
                                                                      numberOr(Number(event.target.value), entry.ms),
                                                                      0,
                                                                      10000,
                                                                  ),
                                                              }
                                                            : entry,
                                                    ),
                                                })
                                            }
                                            className={chipInputClass}
                                        />
                                    </label>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleEffect('glow')}
                                    className={`rounded-sm border px-2 py-1 text-xs ${effectOf('glow') ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'}`}
                                >
                                    {t('properties.effect.glow')}
                                </button>
                                {effectOf('glow') && (
                                    <label className="flex items-center gap-1 text-[10px] text-muted">
                                        {t('properties.effect.strength')}
                                        <input
                                            type="number"
                                            min={0}
                                            max={10}
                                            step={0.5}
                                            aria-label={t('properties.effect.glow')}
                                            value={effectOf('glow')?.strength ?? 0}
                                            onChange={(event) =>
                                                patch({
                                                    effects: resolved.effects.map((entry) =>
                                                        entry.type === 'glow'
                                                            ? {
                                                                  ...entry,
                                                                  strength: clamp(
                                                                      numberOr(
                                                                          Number(event.target.value),
                                                                          entry.strength,
                                                                      ),
                                                                      0,
                                                                      10,
                                                                  ),
                                                              }
                                                            : entry,
                                                    ),
                                                })
                                            }
                                            className={chipInputClass}
                                        />
                                    </label>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1 pt-1">
                                {motionTypes.map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => toggleMotion(type)}
                                        className={`rounded-sm border px-2 py-1 text-xs ${
                                            effectOf(type)
                                                ? 'border-accent bg-accent/15 text-ink'
                                                : 'border-line text-muted hover:text-ink'
                                        }`}
                                    >
                                        {t(`properties.effect.${type}` as MessageKey)}
                                    </button>
                                ))}
                            </div>
                            {effectOf('shake') && (
                                <label className="flex items-center gap-1 text-[10px] text-muted">
                                    {t('properties.effect.intensity')}
                                    <input
                                        type="number"
                                        min={0.5}
                                        max={2}
                                        step={0.5}
                                        aria-label={t('properties.effect.shake')}
                                        value={effectOf('shake')?.intensity ?? 1}
                                        onChange={(event) =>
                                            patch({
                                                effects: resolved.effects.map((entry) =>
                                                    entry.type === 'shake'
                                                        ? {
                                                              ...entry,
                                                              intensity: clamp(
                                                                  numberOr(Number(event.target.value), entry.intensity),
                                                                  0.5,
                                                                  2,
                                                              ),
                                                          }
                                                        : entry,
                                                ),
                                            })
                                        }
                                        className={chipInputClass}
                                    />
                                </label>
                            )}
                        </div>
                    </Section>
                </div>
            </div>
        </section>
    );
}
