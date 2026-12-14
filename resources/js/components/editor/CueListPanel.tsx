import { type CSSProperties, useEffect, useState } from 'react';

import { intlLocale, useT, type MessageKey } from '../../i18n';
import { type Cue, duration } from '../../../../lib/subtitle';
import type { Speaker } from '../../../../lib/subtitle';
import type { DetectionMode } from '../../../../lib/diarization';
import { isCueStyleEmpty, type CuePlacement, type CueStyle } from '../../../../lib/style';
import { btnDanger, btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import { formatNumber } from '../../lib/format';
import { timecode } from '../../../../lib/time';
import type { Fps } from '../../../../lib/time';
import { ContextMenu } from './CueContextMenu';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** Placement quick-glyphs for the cue rows (labels live in i18n). */
const placementIcons: Record<CuePlacement, string> = {
    center: '⊙',
    top: '⬆',
    bottom: '⬇',
    leftSmall: '◀',
    rightSmall: '▶',
};

interface Props {
    cues: Cue[];
    speakers: Speaker[];
    /** Manual mode: cues missing a speaker show the drag/Alt+S hint. */
    speakerMode: DetectionMode;
    fps: Fps;
    playheadFrame: number;
    selectedCueId: number | null;
    activeCueId: number | null;
    overlapIds: Set<number>;
    cueStyles: Record<number, CueStyle>;
    saveState: SaveState;
    onRetrySave: () => void;
    onSelect: (id: number) => void;
    onEditText: (id: number, text: string) => void;
    onAdd: () => void;
    /** Clear a cue's per-cue override ("kembalikan ke tema"). */
    onClearStyle: (id: number) => void;
    onInsertBefore: (id: number) => void;
    onInsertAfter: (id: number) => void;
    /** Newly inserted cue: enter text-edit mode on it so typing starts now. */
    autoEditId: number | null;
    onDuplicate: (id: number) => void;
    onDelete: (id: number) => void;
    onSplit: (id: number) => void;
    onMerge: (id: number) => void;
    onShiftAll: (delta: number) => void;
    className?: string;
    style?: CSSProperties;
}

export function CueListPanel({
    cues,
    speakers,
    speakerMode,
    fps,
    playheadFrame,
    selectedCueId,
    activeCueId,
    overlapIds,
    cueStyles,
    saveState,
    onRetrySave,
    onSelect,
    onEditText,
    onAdd,
    onClearStyle,
    onInsertBefore,
    onInsertAfter,
    autoEditId,
    onDuplicate,
    onDelete,
    onSplit,
    onMerge,
    onShiftAll,
    className,
    style,
}: Props) {
    const t = useT();
    const [editingId, setEditingId] = useState<number | null>(null);
    const [preEdit, setPreEdit] = useState('');
    // Right-click menu for a cue row (position + target cue).
    const [menu, setMenu] = useState<{ x: number; y: number; cueId: number } | null>(null);

    const startEditing = (id: number, text: string) => {
        setPreEdit(text);
        setEditingId(id);
    };

    // A freshly inserted cue goes straight into its text field.
    useEffect(() => {
        if (autoEditId === null) return;
        const cue = cues.find((candidate) => candidate.id === autoEditId);
        if (cue) startEditing(cue.id, cue.text);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoEditId]);

    const selectedIndex = cues.findIndex((cue) => cue.id === selectedCueId);
    const selected = selectedIndex === -1 ? undefined : cues[selectedIndex];
    const canSplit = selected !== undefined && selected.startFrame < playheadFrame && playheadFrame < selected.endFrame;
    const canMerge = selectedIndex !== -1 && selectedIndex < cues.length - 1;
    const canShiftBack = cues.length > 0 && cues.every((cue) => cue.startFrame >= 1);

    return (
        <section
            className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`}
            style={style}
            onContextMenu={(event) => event.preventDefault()}
        >
            <header className="flex items-center justify-between border-b border-subtle px-3 py-2">
                <h2 className="text-xs font-medium tracking-wide text-muted uppercase">{t('cues.title')}</h2>
                <span className="flex items-center gap-2 text-xs text-muted">
                    {saveState === 'error' ? (
                        <button
                            type="button"
                            onClick={onRetrySave}
                            title={t('error.saveFailed')}
                            className="text-red-500 hover:underline"
                        >
                            {t('cues.saveError')} — {t('error.retry')}
                        </button>
                    ) : (
                        <span>{saveState === 'saving' ? t('cues.saving') : t('cues.saved')}</span>
                    )}
                    <span>{formatNumber(cues.length, intlLocale())}</span>
                </span>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
                {cues.length === 0 && <p className="px-3 py-2 text-xs text-muted">{t('cues.empty')}</p>}
                {cues.map((cue, index) => {
                    const active = cue.id === activeCueId;
                    const selectedRow = cue.id === selectedCueId;
                    const hasBadges =
                        overlapIds.has(cue.id) || !isCueStyleEmpty(cueStyles[cue.id]) || cue.speakerSuggested === true;
                    const speaker = speakers.find((candidate) => candidate.id === cue.speakerId);
                    return (
                        <div
                            key={cue.id}
                            onContextMenu={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                onSelect(cue.id);
                                setMenu({ x: event.clientX, y: event.clientY, cueId: cue.id });
                            }}
                            className={`relative border-b border-subtle ${selectedRow ? 'bg-accent-subtle' : active ? 'bg-accent/5' : ''}`}
                        >
                            {active && <span className="absolute top-0 bottom-0 left-0 w-0.5 bg-accent" />}
                            {/* Badge layer sits outside the row button (buttons can't nest); the override badge clears on click. */}
                            {hasBadges && (
                                <div className="pointer-events-none absolute top-1/2 right-2 z-10 flex -translate-y-1/2 items-center gap-1">
                                    {cue.speakerSuggested === true && (
                                        <span
                                            data-cue-suggested={cue.id}
                                            title={t('speakers.detect.badge')}
                                            className="rounded-sm border border-sky-500/50 px-1 text-[9px] tracking-wide text-sky-600 uppercase dark:text-sky-400"
                                        >
                                            {t('speakers.detect.badge')}
                                        </span>
                                    )}
                                    {overlapIds.has(cue.id) && (
                                        <span
                                            title={t('cues.overlapBadge')}
                                            className="rounded-sm border border-amber-500/50 px-1 text-[9px] tracking-wide text-amber-600 uppercase dark:text-amber-400"
                                        >
                                            {t('cues.overlapBadge')}
                                        </span>
                                    )}
                                    {!isCueStyleEmpty(cueStyles[cue.id]) && (
                                        <button
                                            type="button"
                                            data-cue-override-badge={cue.id}
                                            title={t('cues.clearOverride')}
                                            onClick={() => onClearStyle(cue.id)}
                                            className="pointer-events-auto rounded-sm border border-accent/40 px-1 text-[9px] tracking-wide text-accent uppercase hover:bg-accent/15"
                                        >
                                            {t('cues.styled')}
                                        </button>
                                    )}
                                </div>
                            )}
                            {editingId === cue.id ? (
                                <div className="flex gap-2 px-3 py-2">
                                    <span className="w-5 shrink-0 text-xs tabular-nums text-muted">{index + 1}</span>
                                    <textarea
                                        autoFocus
                                        rows={2}
                                        value={cue.text}
                                        onChange={(event) => onEditText(cue.id, event.target.value)}
                                        onContextMenu={(event) => event.stopPropagation()}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Escape') {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                onEditText(cue.id, preEdit);
                                                setEditingId(null);
                                            }
                                        }}
                                        onBlur={() => setEditingId(null)}
                                        className="min-w-0 flex-1 rounded-sm border border-accent bg-surface-2 px-2 py-1 text-sm text-ink"
                                    />
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    data-cue-row={cue.id}
                                    onClick={() => onSelect(cue.id)}
                                    onDoubleClick={() => startEditing(cue.id, cue.text)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();
                                            startEditing(cue.id, cue.text);
                                        }
                                    }}
                                    className={`flex w-full gap-2 py-2 pl-3 text-left ${
                                        cue.speakerSuggested === true ? 'pr-40' : hasBadges ? 'pr-24' : 'pr-3'
                                    } ${selectedRow ? 'text-ink' : 'text-muted hover:bg-surface'}`}
                                >
                                    <span className="w-5 shrink-0 text-xs tabular-nums">{index + 1}</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm">{cue.text}</span>
                                        <span className="block text-xs tabular-nums">
                                            {formatNumber(cue.startFrame, intlLocale())}–
                                            {formatNumber(cue.endFrame, intlLocale())} ·{' '}
                                            {formatNumber(duration(cue), intlLocale())} f
                                            <span className="ml-2 text-muted/60">
                                                {timecode(fps, cue.startFrame)}–{timecode(fps, cue.endFrame)}
                                            </span>
                                            {speaker && (
                                                <span className="ml-2 inline-flex items-center gap-1">
                                                    <span
                                                        aria-hidden
                                                        className="h-2 w-2 shrink-0 rounded-full"
                                                        style={{ backgroundColor: speaker.color }}
                                                    />
                                                    {speaker.name}
                                                </span>
                                            )}
                                            {!speaker && speakers.length > 0 && speakerMode === 'manual' && (
                                                <span data-speaker-hint={cue.id} className="ml-2 text-muted/60 italic">
                                                    {t('cues.speakerHint')}
                                                </span>
                                            )}
                                            {cue.placement && (
                                                <span
                                                    className="ml-1.5"
                                                    title={t(`placement.${cue.placement}` as MessageKey)}
                                                >
                                                    {placementIcons[cue.placement]}
                                                </span>
                                            )}
                                        </span>
                                    </span>
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center gap-1 border-t border-subtle px-2 py-2">
                <button type="button" onClick={onAdd} className={btnPrimary}>
                    {t('cues.add')}
                </button>
                {selected !== undefined && (
                    <>
                        <button type="button" onClick={() => onInsertBefore(selected.id)} className={btnSecondary}>
                            {t('cues.insertBefore')}
                        </button>
                        <button type="button" onClick={() => onInsertAfter(selected.id)} className={btnSecondary}>
                            {t('cues.insertAfter')}
                        </button>
                    </>
                )}
                <span className="mx-1 h-4 w-px bg-line" />
                <button
                    type="button"
                    disabled={selected === undefined}
                    onClick={() => selected && onDuplicate(selected.id)}
                    className={btnGhost}
                >
                    {t('cues.duplicate')}
                </button>
                <button
                    type="button"
                    disabled={selected === undefined}
                    onClick={() => selected && onDelete(selected.id)}
                    className={btnDanger}
                >
                    {t('cues.delete')}
                </button>
                <button
                    type="button"
                    disabled={!canSplit}
                    onClick={() => selected && onSplit(selected.id)}
                    className={btnGhost}
                >
                    {t('cues.split')}
                </button>
                <button
                    type="button"
                    disabled={!canMerge}
                    onClick={() => selected && onMerge(selected.id)}
                    className={btnGhost}
                >
                    {t('cues.merge')}
                </button>
                <span className="mx-1 h-4 w-px bg-line" />
                <button type="button" disabled={!canShiftBack} onClick={() => onShiftAll(-1)} className={btnGhost}>
                    {t('cues.shiftBack')}
                </button>
                <button type="button" disabled={cues.length === 0} onClick={() => onShiftAll(1)} className={btnGhost}>
                    {t('cues.shiftForward')}
                </button>
            </div>

            {menu && (
                <ContextMenu
                    x={menu.x}
                    y={menu.y}
                    label={t('cues.menu.label')}
                    onClose={() => setMenu(null)}
                    items={[
                        { label: t('cues.menu.insertBefore'), onSelect: () => onInsertBefore(menu.cueId) },
                        { label: t('cues.menu.insertAfter'), onSelect: () => onInsertAfter(menu.cueId) },
                        {
                            label: t('cues.menu.duplicate'),
                            separatorBefore: true,
                            onSelect: () => onDuplicate(menu.cueId),
                        },
                        { label: t('cues.menu.delete'), danger: true, onSelect: () => onDelete(menu.cueId) },
                    ]}
                />
            )}
        </section>
    );
}
