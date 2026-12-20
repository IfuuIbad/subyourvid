import { type CSSProperties, useEffect, useState } from 'react';

import { intlLocale, useT, type MessageKey } from '../../i18n';
import { cpsOf, type Cue } from '../../../../lib/subtitle';
import type { Speaker } from '../../../../lib/subtitle';
import type { DetectionMode } from '../../../../lib/diarization';
import { isCueStyleEmpty, type CuePlacement, type CueStyle } from '../../../../lib/style';
import { chip, iconBtn24 } from '../../lib/buttons';
import { formatNumber } from '../../lib/format';
import { timecodeMsShort } from '../../../../lib/time';
import type { Fps } from '../../../../lib/time';
import { ContextMenu } from './CueContextMenu';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** Above this, a cue reads too fast (docs/DESIGN.md readability guidance). */
const CPS_WARNING_THRESHOLD = 17;

/** Placement quick-glyphs for the cue rows (labels live in i18n). */
const placementIcons: Record<CuePlacement, string> = {
    center: '⊙',
    top: '⬆',
    bottom: '⬇',
    leftSmall: '◀',
    rightSmall: '▶',
};

type CueFilter = 'all' | 'needsReview' | number;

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
    const [filter, setFilter] = useState<CueFilter>('all');
    const [searchOpen, setSearchOpen] = useState(false);
    const [search, setSearch] = useState('');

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
    const needsReviewCount = cues.filter((cue) => cue.speakerSuggested === true).length;
    const query = search.trim().toLowerCase();
    const visibleCues = cues.filter((cue) => {
        if (filter === 'needsReview' && cue.speakerSuggested !== true) return false;
        if (typeof filter === 'number' && cue.speakerId !== filter) return false;
        if (query !== '' && !cue.text.toLowerCase().includes(query)) return false;
        return true;
    });

    return (
        <section
            className={`flex min-h-0 flex-col border border-line bg-panel ${className ?? ''}`}
            style={style}
            onContextMenu={(event) => event.preventDefault()}
        >
            <header className="flex h-10 shrink-0 items-center gap-2 border-b border-subtle py-0 pr-2 pl-3">
                <h2 className="text-[13px] font-semibold">{t('cues.title')}</h2>
                <span className="text-[11px] text-muted">{formatNumber(cues.length, intlLocale())}</span>
                <span className="flex-1" />
                {saveState === 'error' && (
                    <button
                        type="button"
                        onClick={onRetrySave}
                        title={t('error.saveFailed')}
                        className="text-xs text-danger hover:underline"
                    >
                        {t('cues.saveError')} — {t('error.retry')}
                    </button>
                )}
                <button
                    type="button"
                    aria-label={t('cues.search')}
                    aria-pressed={searchOpen}
                    onClick={() => setSearchOpen((open) => !open)}
                    className={iconBtn24}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <circle cx="7" cy="7" r="4.5" />
                        <path d="M10.5 10.5L14 14" />
                    </svg>
                </button>
                <button type="button" aria-label={t('cues.add')} onClick={onAdd} className={iconBtn24}>
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M8 3v10M3 8h10" />
                    </svg>
                </button>
            </header>

            {searchOpen && (
                <div className="border-b border-subtle px-3 py-2">
                    <input
                        autoFocus
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t('cues.search')}
                        className="w-full rounded-sm border border-line bg-surface-2 px-2 py-1 text-xs text-ink"
                    />
                </div>
            )}

            <div className="flex flex-wrap gap-1.5 border-b border-subtle px-3 py-2">
                <button
                    type="button"
                    aria-pressed={filter === 'all'}
                    onClick={() => setFilter('all')}
                    className={chip(filter === 'all')}
                >
                    {t('cues.filterAll')}
                </button>
                {speakers.map((speaker) => (
                    <button
                        key={speaker.id}
                        type="button"
                        aria-pressed={filter === speaker.id}
                        onClick={() => setFilter(speaker.id)}
                        className={chip(filter === speaker.id)}
                    >
                        <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: speaker.color }}
                        />
                        {speaker.name}
                    </button>
                ))}
                {needsReviewCount > 0 && (
                    <button
                        type="button"
                        aria-pressed={filter === 'needsReview'}
                        onClick={() => setFilter('needsReview')}
                        className={`${chip(filter === 'needsReview')} text-warning`}
                    >
                        {t('cues.needsReview', { count: needsReviewCount })}
                    </button>
                )}
            </div>

            <div
                role="grid"
                aria-label={t('cues.title')}
                className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5"
            >
                {visibleCues.length === 0 && <p className="px-3 py-2 text-xs text-muted">{t('cues.empty')}</p>}
                {visibleCues.map((cue) => {
                    const index = cues.findIndex((candidate) => candidate.id === cue.id);
                    const active = cue.id === activeCueId;
                    const selectedRow = cue.id === selectedCueId;
                    const hasBadges =
                        overlapIds.has(cue.id) || !isCueStyleEmpty(cueStyles[cue.id]) || cue.speakerSuggested === true;
                    const speaker = speakers.find((candidate) => candidate.id === cue.speakerId);
                    const cps = cpsOf(cue, fps);
                    return (
                        <div
                            key={cue.id}
                            role="row"
                            aria-selected={selectedRow}
                            onContextMenu={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                onSelect(cue.id);
                                setMenu({ x: event.clientX, y: event.clientY, cueId: cue.id });
                            }}
                            className={`relative rounded-sm border ${
                                selectedRow
                                    ? 'border-accent-border bg-accent-subtle'
                                    : active
                                      ? 'border-transparent bg-accent/5'
                                      : 'border-transparent'
                            }`}
                        >
                            {active && (
                                <span className="absolute top-0.5 bottom-0.5 left-0 w-0.5 rounded-full bg-accent" />
                            )}
                            {/* Badge layer sits outside the row button (buttons can't nest); the override badge clears on click. */}
                            {hasBadges && (
                                <div className="pointer-events-none absolute top-1/2 right-2 z-10 flex -translate-y-1/2 items-center gap-1">
                                    {cue.speakerSuggested === true && (
                                        <span
                                            data-cue-suggested={cue.id}
                                            title={t('speakers.detect.badge')}
                                            className="rounded-sm border border-accent-border px-1 text-[9px] tracking-wide text-accent-text uppercase"
                                        >
                                            {t('speakers.detect.badge')}
                                        </span>
                                    )}
                                    {overlapIds.has(cue.id) && (
                                        <span
                                            title={t('cues.overlapBadge')}
                                            className="rounded-sm border border-warning/50 px-1 text-[9px] tracking-wide text-warning uppercase"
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
                                <div className="flex gap-2.5 px-2.5 py-2">
                                    <span className="w-[18px] shrink-0 text-right text-[11px] leading-4 text-muted tabular-nums">
                                        {index + 1}
                                    </span>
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
                                    className={`flex w-full gap-2.5 py-2 pl-2.5 text-left ${
                                        cue.speakerSuggested === true ? 'pr-40' : hasBadges ? 'pr-24' : 'pr-2.5'
                                    }`}
                                >
                                    <span className="w-[18px] shrink-0 text-right text-[11px] leading-4 text-muted tabular-nums">
                                        {index + 1}
                                    </span>
                                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                                        <span className="flex items-center gap-2">
                                            <span className="text-xs leading-4 text-secondary tabular-nums">
                                                {timecodeMsShort(fps, cue.startFrame)} →{' '}
                                                {timecodeMsShort(fps, cue.endFrame)}
                                            </span>
                                            <span className="flex-1" />
                                            <span
                                                className={`text-[11px] tabular-nums ${cps > CPS_WARNING_THRESHOLD ? 'text-warning' : 'text-muted'}`}
                                            >
                                                {cps} cps
                                            </span>
                                        </span>
                                        <span className="block truncate text-[13px] leading-[18px] text-ink">
                                            {cue.text}
                                        </span>
                                        <span className="flex flex-wrap items-center gap-1.5">
                                            {speaker && (
                                                <span className="inline-flex items-center gap-1.5 text-xs text-secondary">
                                                    <span
                                                        aria-hidden
                                                        className="h-2 w-2 shrink-0 rounded-full"
                                                        style={{ backgroundColor: speaker.color }}
                                                    />
                                                    {speaker.name}
                                                </span>
                                            )}
                                            {!speaker && speakers.length > 0 && speakerMode === 'manual' && (
                                                <span data-speaker-hint={cue.id} className="text-xs text-muted italic">
                                                    {t('cues.speakerHint')}
                                                </span>
                                            )}
                                            {cue.placement && (
                                                <span
                                                    title={t(`placement.${cue.placement}` as MessageKey)}
                                                    className="text-xs"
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
                        ...(canSplit
                            ? [{ label: t('cues.split'), separatorBefore: true, onSelect: () => onSplit(menu.cueId) }]
                            : []),
                        ...(canMerge ? [{ label: t('cues.merge'), onSelect: () => onMerge(menu.cueId) }] : []),
                        ...(canShiftBack ? [{ label: t('cues.shiftBack'), onSelect: () => onShiftAll(-1) }] : []),
                        { label: t('cues.shiftForward'), onSelect: () => onShiftAll(1) },
                    ]}
                />
            )}
        </section>
    );
}
