import { useEffect, useState } from 'react';
import { useT, type MessageKey } from '../../i18n';
import { avatarImageUrl, deleteAvatar, uploadAvatar } from '../../lib/avatarApi';
import { btnGhost, btnPrimary, btnSecondary } from '../../lib/buttons';
import {
    createLibrarySpeaker,
    loadSpeakerLibrary,
    speakerLibraryAvatarUrl,
    uploadLibrarySpeakerAvatar,
    type LibrarySpeaker,
} from '../../lib/speakerLibraryApi';
import { PresetChip } from './PropertiesPanel';
import { DEFAULT_AVATAR_SIZE, defaultAvatarPosition, type AvatarDisplayMode } from '../../../../lib/avatar';
import { addSpeaker, removeSpeaker, updateSpeaker } from '../../../../lib/speakers';
import { builtinPresets, rgbaFromHex, type CueStyle } from '../../../../lib/style';
import type { Speaker } from '../../../../lib/subtitle';
import {
    canRunAuto,
    isBusy,
    stepOf,
    type DetectionMode,
    type DiarizePhase,
    type DiarizeStatus,
} from '../../../../lib/diarization';

const AVATAR_MODES: readonly AvatarDisplayMode[] = ['subtitle', 'name', 'avatar'];

interface Props {
    projectId: number;
    speakers: Speaker[];
    onChange: (speakers: Speaker[]) => void;
    /** Assign the selected cue / every cue to a speaker (undefined = unassign). */
    onAssignCue: (speakerId: number | undefined) => void;
    onAssignAll: (speakerId: number | undefined) => void;
    selectedCueId: number | null;
    onClose: () => void;
    /** Jump to the style panel with scope preselected to this speaker's theme. */
    onEditStyle: (speakerId: number) => void;
    /** Detection mode lives in the editor shell: the transcribe dialog's
     * auto-chain needs it even when this menu isn't open. */
    mode: DetectionMode;
    onModeChange: (mode: DetectionMode) => void;
    /** Auto speaker detection: live run state plus the flow actions. */
    diarizeStatus: DiarizeStatus | null;
    /** Cues still carrying an unconfirmed auto label (the review badges). */
    suggestedCount: number;
    onRunAuto: (force: boolean) => void;
    onCancelAuto: () => void;
    onAcceptAll: () => void;
}

/** Preset id of a speaker theme ('' = none, 'custom' = hand-tuned). */
function presetIdOf(theme: CueStyle | undefined): string {
    if (!theme) return '';
    const match = builtinPresets().find((preset) => JSON.stringify(preset.style) === JSON.stringify(theme));
    return match?.id ?? 'custom';
}

function phaseKey(phase: DiarizePhase | undefined): MessageKey {
    switch (phase) {
        case 'downloading':
            return 'speakers.detect.phase.downloading';
        case 'extracting':
            return 'speakers.detect.phase.extracting';
        default:
            return 'speakers.detect.phase.diarizing';
    }
}

/**
 * 'Pembicara' menu: add/remove/rename/recolor speakers, pick a per-speaker
 * theme bundle, bulk-assign cues, and choose how speakers are detected
 * ('Cara deteksi': manual labeling vs the opt-in auto run).
 */
export function SpeakersDialog({
    projectId,
    speakers,
    onChange,
    onAssignCue,
    onAssignAll,
    selectedCueId,
    onClose,
    onEditStyle,
    mode,
    onModeChange,
    diarizeStatus,
    suggestedCount,
    onRunAuto,
    onCancelAuto,
    onAcceptAll,
}: Props) {
    const t = useT();
    const presets = builtinPresets();
    const [force, setForce] = useState(false);
    const step = stepOf(diarizeStatus);
    const busy = isBusy(step);
    const [avatarUploading, setAvatarUploading] = useState<Set<number>>(new Set());
    const [avatarErrors, setAvatarErrors] = useState<Record<number, string>>({});
    const [library, setLibrary] = useState<LibrarySpeaker[]>([]);
    const [libraryPick, setLibraryPick] = useState('');
    const [libraryBusy, setLibraryBusy] = useState(false);
    const [libraryError, setLibraryError] = useState<string | null>(null);

    useEffect(() => {
        loadSpeakerLibrary()
            .then(setLibrary)
            .catch(() => {
                // the library picker stays empty; not critical path for this dialog
            });
    }, []);

    const addFromLibrary = async () => {
        const entry = library.find((candidate) => String(candidate.id) === libraryPick);
        if (!entry) return;
        const withNewRow = addSpeaker(speakers);
        const created = withNewRow[withNewRow.length - 1];
        const named = updateSpeaker(withNewRow, created.id, { name: entry.name, color: entry.color });
        onChange(named);
        setLibraryPick('');
        if (!entry.hasAvatar) return;
        setLibraryBusy(true);
        setLibraryError(null);
        try {
            const blob = await fetch(speakerLibraryAvatarUrl(entry.id)).then((response) => response.blob());
            const avatarPath = await uploadAvatar(
                projectId,
                created.id,
                new File([blob], 'avatar', { type: blob.type }),
            );
            onChange(updateSpeaker(named, created.id, { avatarPath }));
        } catch {
            setLibraryError(t('speakers.library.avatarCopyFailed'));
        } finally {
            setLibraryBusy(false);
        }
    };

    const saveToLibrary = async (speaker: Speaker) => {
        setLibraryError(null);
        try {
            const created = await createLibrarySpeaker(speaker.name, speaker.color);
            if (speaker.avatarPath) {
                const blob = await fetch(avatarImageUrl(projectId, speaker.id)).then((response) => response.blob());
                await uploadLibrarySpeakerAvatar(created.id, blob);
            }
            setLibrary(await loadSpeakerLibrary());
        } catch {
            setLibraryError(t('speakers.library.saveFailed'));
        }
    };

    const handleAvatarUpload = async (speakerId: number, file: File) => {
        setAvatarUploading((prev) => new Set(prev).add(speakerId));
        setAvatarErrors((prev) => ({ ...prev, [speakerId]: '' }));
        try {
            const avatarPath = await uploadAvatar(projectId, speakerId, file);
            onChange(updateSpeaker(speakers, speakerId, { avatarPath }));
        } catch {
            setAvatarErrors((prev) => ({ ...prev, [speakerId]: t('speakers.avatar.uploadFailed') }));
        } finally {
            setAvatarUploading((prev) => {
                const next = new Set(prev);
                next.delete(speakerId);
                return next;
            });
        }
    };

    const handleAvatarRemove = async (speakerId: number) => {
        try {
            await deleteAvatar(projectId, speakerId);
            onChange(updateSpeaker(speakers, speakerId, { avatarPath: undefined }));
        } catch {
            setAvatarErrors((prev) => ({ ...prev, [speakerId]: t('speakers.avatar.removeFailed') }));
        }
    };

    const setAvatarPositionAxis = (speakerId: number, speaker: Speaker, axis: 'x' | 'y', percent: number) => {
        const current = speaker.avatarPosition ?? defaultAvatarPosition(speaker.avatarSize ?? DEFAULT_AVATAR_SIZE);
        const ratio = Math.min(100, Math.max(0, percent)) / 100;
        onChange(updateSpeaker(speakers, speakerId, { avatarPosition: { ...current, [axis]: ratio } }));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('speakers.title')}
                data-speakers-dialog
                className="max-h-full w-full max-w-lg overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <h2 className="text-sm font-medium">{t('speakers.title')}</h2>
                <p className="mt-1 text-xs text-muted">{t('speakers.hint')}</p>

                <div className="mt-4 space-y-2">
                    {speakers.map((speaker) => (
                        <div
                            key={speaker.id}
                            data-speaker-row={speaker.id}
                            className="space-y-2 rounded-sm border border-line px-2 py-2"
                        >
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    aria-label={t('speakers.color')}
                                    data-speaker-color={speaker.id}
                                    value={speaker.color.slice(0, 7)}
                                    onChange={(event) => {
                                        const parsed = rgbaFromHex(event.target.value);
                                        if (parsed) {
                                            onChange(
                                                updateSpeaker(speakers, speaker.id, { color: event.target.value }),
                                            );
                                        }
                                    }}
                                    className="h-7 w-10 shrink-0 cursor-pointer rounded-sm border border-line bg-surface"
                                />
                                <input
                                    type="text"
                                    aria-label={t('speakers.name')}
                                    data-speaker-name={speaker.id}
                                    value={speaker.name}
                                    onChange={(event) =>
                                        onChange(updateSpeaker(speakers, speaker.id, { name: event.target.value }))
                                    }
                                    className="min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1 text-sm text-ink"
                                />
                            </div>

                            <div
                                role="group"
                                aria-label={t('speakers.theme')}
                                data-speaker-theme={speaker.id}
                                className="flex items-center gap-1 overflow-x-auto pb-1"
                            >
                                <button
                                    type="button"
                                    data-speaker-theme-none={speaker.id}
                                    onClick={() => onChange(updateSpeaker(speakers, speaker.id, { theme: undefined }))}
                                    className={`shrink-0 rounded-sm border px-2 py-1.5 text-xs ${
                                        presetIdOf(speaker.theme) === ''
                                            ? 'border-accent text-accent'
                                            : 'border-line text-muted'
                                    }`}
                                >
                                    {t('speakers.themeNone')}
                                </button>
                                {presets.map((preset) => (
                                    <div key={preset.id} className="shrink-0">
                                        <PresetChip
                                            preset={preset}
                                            selected={presetIdOf(speaker.theme) === preset.id}
                                            onApply={() =>
                                                onChange(
                                                    updateSpeaker(speakers, speaker.id, {
                                                        theme: { ...preset.style },
                                                    }),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                                {presetIdOf(speaker.theme) === 'custom' && (
                                    <span
                                        data-speaker-theme-custom={speaker.id}
                                        className="shrink-0 rounded-sm border border-accent px-2 py-1.5 text-xs text-accent"
                                    >
                                        {t('speakers.themeCustom')}
                                    </span>
                                )}
                            </div>

                            <div
                                className="space-y-2 rounded-sm border border-line/60 p-2"
                                data-speaker-avatar={speaker.id}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-muted">{t('speakers.avatar.title')}</span>
                                    <div
                                        role="group"
                                        aria-label={t('speakers.avatar.mode')}
                                        data-speaker-avatar-mode={speaker.id}
                                        className="flex items-center gap-1 rounded-sm border border-line bg-surface p-0.5"
                                    >
                                        {AVATAR_MODES.map((mode) => (
                                            <button
                                                key={mode}
                                                type="button"
                                                data-speaker-avatar-mode-option={`${speaker.id}-${mode}`}
                                                aria-pressed={(speaker.displayMode ?? 'subtitle') === mode}
                                                onClick={() =>
                                                    onChange(updateSpeaker(speakers, speaker.id, { displayMode: mode }))
                                                }
                                                className={`rounded-sm px-2 py-1 text-xs ${
                                                    (speaker.displayMode ?? 'subtitle') === mode
                                                        ? 'bg-accent text-white'
                                                        : 'text-muted'
                                                }`}
                                            >
                                                {t(`speakers.avatar.mode.${mode}` as MessageKey)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-line bg-surface">
                                        {speaker.avatarPath && (
                                            <img
                                                src={avatarImageUrl(projectId, speaker.id)}
                                                alt=""
                                                data-speaker-avatar-thumb={speaker.id}
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <label className={`cursor-pointer ${btnGhost}`}>
                                        {t('speakers.avatar.upload')}
                                        <input
                                            type="file"
                                            accept="image/png,image/webp"
                                            data-speaker-avatar-file={speaker.id}
                                            disabled={avatarUploading.has(speaker.id)}
                                            onChange={(event) => {
                                                const file = event.target.files?.[0];
                                                event.target.value = '';
                                                if (file) void handleAvatarUpload(speaker.id, file);
                                            }}
                                            className="hidden"
                                        />
                                    </label>
                                    {speaker.avatarPath && (
                                        <button
                                            type="button"
                                            data-speaker-avatar-remove={speaker.id}
                                            onClick={() => void handleAvatarRemove(speaker.id)}
                                            className={btnGhost}
                                        >
                                            {t('speakers.avatar.remove')}
                                        </button>
                                    )}
                                </div>
                                {avatarErrors[speaker.id] && (
                                    <p data-speaker-avatar-error={speaker.id} className="text-xs text-red-500">
                                        {avatarErrors[speaker.id]}
                                    </p>
                                )}

                                {(speaker.displayMode ?? 'subtitle') !== 'subtitle' && (
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 text-xs text-muted">
                                            {t('speakers.avatar.size')}
                                            <input
                                                type="range"
                                                min={15}
                                                max={35}
                                                step={1}
                                                data-speaker-avatar-size={speaker.id}
                                                value={Math.round((speaker.avatarSize ?? DEFAULT_AVATAR_SIZE) * 100)}
                                                onChange={(event) =>
                                                    onChange(
                                                        updateSpeaker(speakers, speaker.id, {
                                                            avatarSize: Number(event.target.value) / 100,
                                                        }),
                                                    )
                                                }
                                                className="flex-1 accent-sky-500"
                                            />
                                            <span className="tabular-nums">
                                                {Math.round((speaker.avatarSize ?? DEFAULT_AVATAR_SIZE) * 100)}%
                                            </span>
                                        </label>
                                        <div className="flex items-center gap-2">
                                            {(['x', 'y'] as const).map((axis) => (
                                                <label
                                                    key={axis}
                                                    className="flex items-center gap-1 text-xs text-muted"
                                                >
                                                    {t(`speakers.avatar.${axis}` as MessageKey)}
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        step={0.1}
                                                        data-speaker-avatar={`${speaker.id}-${axis}`}
                                                        value={(
                                                            (
                                                                speaker.avatarPosition ??
                                                                defaultAvatarPosition(
                                                                    speaker.avatarSize ?? DEFAULT_AVATAR_SIZE,
                                                                )
                                                            )[axis] * 100
                                                        ).toFixed(1)}
                                                        onChange={(event) =>
                                                            setAvatarPositionAxis(
                                                                speaker.id,
                                                                speaker,
                                                                axis,
                                                                Number(event.target.value),
                                                            )
                                                        }
                                                        className="w-16 rounded-sm border border-line bg-surface px-1.5 py-0.5"
                                                    />
                                                </label>
                                            ))}
                                            <button
                                                type="button"
                                                data-speaker-avatar-reset={speaker.id}
                                                onClick={() =>
                                                    onChange(
                                                        updateSpeaker(speakers, speaker.id, {
                                                            avatarPosition: undefined,
                                                        }),
                                                    )
                                                }
                                                className={btnGhost}
                                            >
                                                {t('speakers.avatar.reset')}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1">
                                <button
                                    type="button"
                                    data-speaker-style={speaker.id}
                                    onClick={() => onEditStyle(speaker.id)}
                                    className={btnGhost}
                                >
                                    {t('speakers.style')}
                                </button>
                                <button
                                    type="button"
                                    data-speaker-assign-cue={speaker.id}
                                    disabled={selectedCueId === null}
                                    onClick={() => onAssignCue(speaker.id)}
                                    className={btnSecondary}
                                >
                                    {t('speakers.assignCue')}
                                </button>
                                <button
                                    type="button"
                                    data-speaker-assign-all={speaker.id}
                                    onClick={() => onAssignAll(speaker.id)}
                                    className={btnGhost}
                                >
                                    {t('speakers.assignAll')}
                                </button>
                                <button
                                    type="button"
                                    data-speaker-save-to-library={speaker.id}
                                    onClick={() => void saveToLibrary(speaker)}
                                    className={btnGhost}
                                >
                                    {t('speakers.library.save')}
                                </button>
                                <button
                                    type="button"
                                    data-speaker-remove={speaker.id}
                                    disabled={speakers.length <= 2}
                                    title={speakers.length <= 2 ? t('speakers.limitRemove') : undefined}
                                    onClick={() => onChange(removeSpeaker(speakers, speaker.id))}
                                    className={`ml-auto ${btnGhost}`}
                                >
                                    {t('speakers.remove')}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-4 rounded-sm border border-line p-3" data-detect-section>
                    <h3 className="text-xs font-medium">{t('speakers.detect.title')}</h3>
                    <p className="mt-1 text-xs text-muted">{t('speakers.detect.hint')}</p>
                    <div className="mt-2 flex gap-1">
                        <button
                            type="button"
                            data-detect-mode="manual"
                            aria-pressed={mode === 'manual'}
                            onClick={() => onModeChange('manual')}
                            className={mode === 'manual' ? btnSecondary : btnGhost}
                        >
                            {t('speakers.detect.manual')}
                        </button>
                        <button
                            type="button"
                            data-detect-mode="auto"
                            aria-pressed={mode === 'auto'}
                            onClick={() => onModeChange('auto')}
                            className={mode === 'auto' ? btnSecondary : btnGhost}
                        >
                            {t('speakers.detect.auto')}
                        </button>
                    </div>

                    {mode === 'manual' ? (
                        <p className="mt-2 text-xs text-muted">{t('speakers.detect.manualHint')}</p>
                    ) : busy ? (
                        <div className="mt-2 space-y-2" data-detect-panel>
                            <div
                                role="progressbar"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={diarizeStatus?.progress ?? 0}
                                data-detect-progress
                                className="h-1.5 w-full overflow-hidden rounded-sm bg-surface"
                            >
                                <div
                                    className="h-full bg-accent transition-all"
                                    style={{ width: `${diarizeStatus?.progress ?? 0}%` }}
                                />
                            </div>
                            <p className="text-xs text-muted">
                                <span data-detect-phase>{t(phaseKey(diarizeStatus?.phase))}</span> ·{' '}
                                <span data-detect-percent>{diarizeStatus?.progress ?? 0}%</span>
                            </p>
                            <button type="button" data-detect-cancel onClick={onCancelAuto} className={btnGhost}>
                                {t('speakers.detect.cancel')}
                            </button>
                        </div>
                    ) : (
                        <div className="mt-2 space-y-2" data-detect-panel>
                            <button
                                type="button"
                                data-detect-run
                                disabled={!canRunAuto(mode, step)}
                                onClick={() => onRunAuto(force)}
                                className={btnPrimary}
                            >
                                {step === 'idle' ? t('speakers.detect.run') : t('speakers.detect.rerun')}
                            </button>
                            <label className="flex items-center gap-2 text-xs text-muted">
                                <input
                                    type="checkbox"
                                    data-detect-force
                                    checked={force}
                                    onChange={(event) => setForce(event.target.checked)}
                                    className="h-3.5 w-3.5 accent-sky-500"
                                />
                                {t('speakers.detect.force')}
                            </label>
                            {step === 'done' && suggestedCount > 0 && (
                                <div
                                    className="flex items-center gap-2 rounded-sm border border-sky-500/40 bg-sky-500/10 px-2 py-1.5"
                                    data-detect-suggested
                                >
                                    <span className="text-xs text-sky-600 dark:text-sky-400">
                                        {t('speakers.detect.suggestedCount', { count: suggestedCount })}
                                    </span>
                                    <button
                                        type="button"
                                        data-detect-accept-all
                                        onClick={onAcceptAll}
                                        className={`ml-auto ${btnSecondary}`}
                                    >
                                        {t('speakers.detect.acceptAll')}
                                    </button>
                                </div>
                            )}
                            {step === 'error' && (
                                <p data-detect-error className="text-xs text-red-500">
                                    {diarizeStatus?.error ?? t('speakers.detect.failed')}
                                </p>
                            )}
                            {step === 'cancelled' && (
                                <p className="text-xs text-muted">{t('speakers.detect.cancelled')}</p>
                            )}
                        </div>
                    )}
                </div>

                {library.length > 0 && (
                    <div className="mt-4 flex items-center gap-2" data-speaker-library-picker>
                        <select
                            aria-label={t('speakers.library.pick')}
                            data-speaker-library-select
                            value={libraryPick}
                            onChange={(event) => setLibraryPick(event.target.value)}
                            className="min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1 text-xs"
                        >
                            <option value="">{t('speakers.library.pick')}</option>
                            {library.map((entry) => (
                                <option key={entry.id} value={entry.id}>
                                    {entry.name}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            data-speaker-library-apply
                            disabled={!libraryPick || speakers.length >= 8 || libraryBusy}
                            title={speakers.length >= 8 ? t('speakers.limitAdd') : undefined}
                            onClick={() => void addFromLibrary()}
                            className={btnSecondary}
                        >
                            {t('speakers.library.add')}
                        </button>
                    </div>
                )}
                {libraryError && (
                    <p data-speaker-library-error className="mt-1 text-xs text-red-500">
                        {libraryError}
                    </p>
                )}

                <div className="mt-4 flex items-center gap-2">
                    <button
                        type="button"
                        data-speakers-add
                        disabled={speakers.length >= 8}
                        title={speakers.length >= 8 ? t('speakers.limitAdd') : undefined}
                        onClick={() => onChange(addSpeaker(speakers))}
                        className={btnSecondary}
                    >
                        {t('speakers.add')}
                    </button>
                    <button type="button" data-speakers-close onClick={onClose} className={`ml-auto ${btnPrimary}`}>
                        {t('cheatsheet.close')}
                    </button>
                </div>
            </div>
        </div>
    );
}
