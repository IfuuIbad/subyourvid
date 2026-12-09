import type { CSSProperties } from 'react';

import { useT, type MessageKey } from '../../i18n';
import {
    builtinPresets,
    isCueStyleEmpty,
    resolve,
    rgbaFromHex,
    rgbaToHex,
    type Alignment,
    type CueStyle,
    type Effect,
    type Rgba,
    type TextStyle,
} from '../../../../lib/style';

export type StyleScope = 'base' | 'cue';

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
};

const inputClass = 'mt-1 w-full rounded-sm border border-line bg-surface px-2 py-1 text-sm text-ink';
const chipInputClass = 'w-16 rounded-sm border border-line bg-surface px-1 py-0.5 text-xs text-ink';

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function numberOr(value: number, fallback: number): number {
    return Number.isFinite(value) ? value : fallback;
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
    segmentReadout,
    className,
    style,
}: Props) {
    const t = useT();
    const cueMode = scope === 'cue';
    const resolved = resolve(cueMode ? cueStyle : undefined, baseStyle);
    const patch = (fields: Partial<TextStyle>) => {
        if (cueMode) onCueChange({ ...cueStyle, ...fields });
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

    return (
        <section className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`} style={style}>
            <header className="border-b border-line px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.title')}</h2>
            </header>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
                {segmentReadout && (
                    <div>
                        <h3 className="text-xs font-medium tracking-wide text-muted uppercase">
                            {t('properties.segment')}
                        </h3>
                        <dl className="mt-2 space-y-1 text-xs">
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
                    </div>
                )}
                <div>
                    <h3 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.scope')}</h3>
                    <div className="mt-2 flex gap-1">
                        <button
                            type="button"
                            onClick={() => onScopeChange('base')}
                            className={`flex-1 border border-line px-2 py-1 text-xs ${!cueMode ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                        >
                            {t('properties.scope.base')}
                        </button>
                        <button
                            type="button"
                            onClick={() => onScopeChange('cue')}
                            className={`flex-1 border border-line px-2 py-1 text-xs ${cueMode ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                        >
                            {t('properties.scope.cue')}
                        </button>
                    </div>
                    {cueMode && (
                        <button
                            type="button"
                            disabled={isCueStyleEmpty(cueStyle)}
                            onClick={() => onCueChange({})}
                            className="mt-1 w-full border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-40"
                        >
                            {t('properties.scope.clear')}
                        </button>
                    )}
                </div>

                <div>
                    <h3 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.style')}</h3>
                    <div className="mt-2 space-y-2">
                        <label className="block">
                            <span className="text-xs text-muted">{t('properties.preset')}</span>
                            <select
                                value=""
                                onChange={(event) => {
                                    const preset = builtinPresets().find((entry) => entry.id === event.target.value);
                                    if (preset) patch(preset.style);
                                }}
                                className={inputClass}
                            >
                                <option value="" disabled>
                                    {cueMode ? t('properties.presetApplyCue') : t('properties.presetApply')}
                                </option>
                                {builtinPresets().map((preset) => (
                                    <option key={preset.id} value={preset.id}>
                                        {t(`preset.${preset.id}` as MessageKey)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="block">
                            <span className="text-xs text-muted">{t('properties.font')}</span>
                            <select
                                value={resolved.fontFamily}
                                onChange={(event) => patch({ fontFamily: event.target.value })}
                                className={inputClass}
                            >
                                {fonts.map((entry) => (
                                    <option key={entry} value={entry}>
                                        {entry}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="flex gap-2">
                            <label className="block flex-1">
                                <span className="text-xs text-muted">{t('properties.size')}</span>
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
                                    className={inputClass}
                                />
                            </label>
                            <label className="block flex-1">
                                <span className="text-xs text-muted">{t('properties.outline')}</span>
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
                                    className={inputClass}
                                />
                            </label>
                            <label className="block flex-1">
                                <span className="text-xs text-muted">{t('properties.margin')}</span>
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
                                    className={inputClass}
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
                </div>

                <div>
                    <h3 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.colors')}</h3>
                    <div className="mt-2 space-y-2">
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
                </div>

                <div>
                    <h3 className="text-xs font-medium tracking-wide text-muted uppercase">{t('properties.align')}</h3>
                    <div className="mt-2 grid w-24 grid-cols-3">
                        {alignmentGrid.map((entry, index) => (
                            <button
                                key={entry}
                                type="button"
                                aria-label={t(`properties.align.${entry}`)}
                                onClick={() => patch({ alignment: entry })}
                                className={`border border-line text-xs ${resolved.alignment === entry ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'} ${
                                    index % 3 === 0 ? 'rounded-l-sm' : ''
                                } ${index % 3 === 2 ? 'rounded-r-sm' : ''} ${index < 3 ? 'rounded-t-sm' : ''} ${index > 5 ? 'rounded-b-sm' : ''}`}
                            >
                                {index < 3 ? index + 7 : index < 6 ? index - 2 : index - 8}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-medium tracking-wide text-muted uppercase">
                        {t('properties.effects')}
                    </h3>
                    <div className="mt-2 space-y-2">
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
                                                                  numberOr(Number(event.target.value), entry.strength),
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
                    </div>
                </div>
            </div>
        </section>
    );
}
