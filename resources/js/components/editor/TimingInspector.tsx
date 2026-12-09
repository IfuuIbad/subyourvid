import { type CSSProperties, useEffect, useState } from 'react';

import { intlLocale, useT } from '../../i18n';
import { type Cue, duration } from '../../../../lib/subtitle';
import { formatNumber } from '../../lib/format';
import { timecode, type Fps } from '../../../../lib/time';

interface Props {
    cue: Cue | undefined;
    fps: Fps;
    playheadFrame: number;
    onSetTiming: (id: number, startFrame: number, endFrame: number) => void;
    className?: string;
    style?: CSSProperties;
}

export function TimingInspector({ cue, fps, playheadFrame, onSetTiming, className, style }: Props) {
    const t = useT();
    return (
        <section className={`flex flex-col border border-line bg-panel ${className ?? ''}`} style={style}>
            <header className="flex items-center justify-between border-b border-line px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('inspector.title')}</h2>
                {cue && (
                    <span className="text-xs tabular-nums text-muted">
                        {formatNumber(duration(cue), intlLocale())} f · {timecode(fps, duration(cue))}
                    </span>
                )}
            </header>

            {!cue ? (
                <p className="px-3 py-2 text-xs text-muted">{t('inspector.noSelection')}</p>
            ) : (
                <div className="flex flex-col gap-2 px-3 py-2">
                    <FrameField
                        label={t('inspector.in')}
                        value={cue.startFrame}
                        max={cue.endFrame - 1}
                        timecode={timecode(fps, cue.startFrame)}
                        onCommit={(frame) => onSetTiming(cue.id, frame, cue.endFrame)}
                    />
                    <FrameField
                        label={t('inspector.out')}
                        value={cue.endFrame}
                        min={cue.startFrame + 1}
                        timecode={timecode(fps, cue.endFrame)}
                        onCommit={(frame) => onSetTiming(cue.id, cue.startFrame, frame)}
                    />
                    <div className="flex gap-1">
                        <button
                            type="button"
                            disabled={playheadFrame >= cue.endFrame}
                            onClick={() => onSetTiming(cue.id, playheadFrame, cue.endFrame)}
                            className={toolClass}
                        >
                            {t('inspector.setIn')}
                        </button>
                        <button
                            type="button"
                            disabled={playheadFrame <= cue.startFrame}
                            onClick={() => onSetTiming(cue.id, cue.startFrame, playheadFrame)}
                            className={toolClass}
                        >
                            {t('inspector.setOut')}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

interface FieldProps {
    label: string;
    value: number;
    min?: number;
    max?: number;
    timecode: string;
    onCommit: (frame: number) => void;
}

function FrameField({ label, value, min = 0, max = Number.MAX_SAFE_INTEGER, timecode: tc, onCommit }: FieldProps) {
    const t = useT();
    const [draft, setDraft] = useState(String(value));

    useEffect(() => setDraft(String(value)), [value]);

    const commit = (candidate: number) => {
        const clamped = Math.min(max, Math.max(min, candidate));
        if (clamped !== value) onCommit(clamped);
        setDraft(String(clamped));
    };

    return (
        <div className="flex items-center gap-1">
            <span className="w-8 shrink-0 text-xs text-muted">{label}</span>
            <input
                type="number"
                step={1}
                min={min}
                max={max === Number.MAX_SAFE_INTEGER ? undefined : max}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        commit(Number(draft));
                    }
                }}
                onBlur={() => commit(Number(draft))}
                aria-label={label}
                className="w-16 rounded-sm border border-line bg-surface px-2 py-1 text-xs tabular-nums text-ink"
            />
            {[-10, -1, 1, 10].map((delta) => (
                <button
                    key={delta}
                    type="button"
                    aria-label={t('inspector.nudge', { delta })}
                    onClick={() => commit(value + delta)}
                    className="rounded-sm border border-line px-1 text-xs tabular-nums text-muted hover:text-ink"
                >
                    {delta > 0 ? `+${delta}` : delta}
                </button>
            ))}
            <span className="ml-auto text-xs tabular-nums text-muted">{tc}</span>
        </div>
    );
}

const toolClass =
    'rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted';
