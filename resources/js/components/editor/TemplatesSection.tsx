import { useRef, useState, type ChangeEvent } from 'react';

import { useT, type MessageKey } from '../../i18n';
import { btnPrimary, btnSecondary } from '../../lib/buttons';
import { type TextStyle, type Transition } from '../../../../lib/style';
import {
    classifySubtitleImport,
    importSubtitles,
    type ImportParams,
    type ImportWarning,
    type ImportedCue,
} from '../../lib/subtitleImport';
import {
    builtinTemplatePacks,
    exportCurrentSetup,
    importTemplate,
    packBundle,
    presetBundle,
    readUserPacks,
    saveUserPack,
    serializeTemplatePack,
    type TemplatePack,
    type TemplateScope,
} from '../../lib/templates';

export interface ImportPreview {
    pack: TemplatePack;
    unmapped: string[];
}

interface DialogProps {
    preview: ImportPreview | null;
    error: MessageKey | null;
    onApply: () => void;
    onClose: () => void;
}

function transitionLabel(t: (key: MessageKey) => string, transition: Transition): string {
    return t(`properties.transition.${transition.kind}` as MessageKey);
}

/** Preview-before-apply dialog for imported files (also the error surface). */
export function ImportPreviewDialog({ preview, error, onApply, onClose }: DialogProps) {
    const t = useT();
    if (!preview && !error) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('template.dialog.title')}
                className="flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('template.dialog.title')}</h2>
                    <button
                        type="button"
                        data-template-dialog-close
                        onClick={onClose}
                        className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                    >
                        {t('template.dialog.close')}
                    </button>
                </div>
                {error ? (
                    <div className="mt-3 text-xs">
                        <p data-template-import-error className="text-red-500">
                            {t(error)}
                        </p>
                        <a href="/docs/templates.md" className="mt-1 inline-block text-accent underline">
                            docs/templates.md
                        </a>
                    </div>
                ) : (
                    preview && (
                        <div className="mt-3 space-y-2 text-xs">
                            <div>
                                <div className="text-sm text-ink">{preview.pack.name}</div>
                                <div className="text-muted">{preview.pack.description}</div>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted">{t('template.dialog.appliesTo')}</span>
                                <span>
                                    {t(
                                        preview.pack.appliesTo === 'base'
                                            ? 'template.dialog.appliesTo.base'
                                            : 'template.dialog.appliesTo.cues',
                                    )}
                                </span>
                            </div>
                            <div>
                                <div className="text-muted">{t('template.dialog.presets')}</div>
                                <div className="mt-0.5 flex flex-wrap gap-1">
                                    {preview.pack.presets.map((preset) => (
                                        <span key={preset.id} className="border border-line px-1.5 py-0.5">
                                            {preset.id}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <div className="text-muted">{t('template.dialog.mapped')}</div>
                                <div data-template-mapped-in>
                                    {t('template.dialog.mappedIn', {
                                        kind:
                                            preview.pack.baseStyle.inTransition.kind === 'none'
                                                ? t('template.dialog.mappedNone')
                                                : transitionLabel(t, preview.pack.baseStyle.inTransition),
                                        frames: preview.pack.baseStyle.inTransition.durationFrames,
                                    })}
                                </div>
                                <div data-template-mapped-out>
                                    {t('template.dialog.mappedOut', {
                                        kind:
                                            preview.pack.baseStyle.outTransition.kind === 'none'
                                                ? t('template.dialog.mappedNone')
                                                : transitionLabel(t, preview.pack.baseStyle.outTransition),
                                        frames: preview.pack.baseStyle.outTransition.durationFrames,
                                    })}
                                </div>
                            </div>
                            {preview.unmapped.length > 0 && (
                                <div data-template-unmapped className="text-muted">
                                    {t('template.dialog.unmapped', { list: preview.unmapped.join(', ') })}
                                </div>
                            )}
                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    data-template-dialog-apply
                                    onClick={onApply}
                                    className={btnPrimary}
                                >
                                    {t('template.apply')}
                                </button>
                                <button
                                    type="button"
                                    data-template-dialog-cancel
                                    onClick={onClose}
                                    className={btnSecondary}
                                >
                                    {t('template.dialog.cancel')}
                                </button>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

export interface SubtitlePreview {
    cues: ImportedCue[];
    warnings: ImportWarning[];
}

export interface SubtitleImportError {
    key: MessageKey;
    params?: ImportParams;
}

interface SubtitleDialogProps {
    preview: SubtitlePreview | null;
    error: SubtitleImportError | null;
    onApply: () => void;
    onClose: () => void;
}

/** Preview-before-apply dialog for imported subtitle files (also the error surface). */
export function SubtitleImportDialog({ preview, error, onApply, onClose }: SubtitleDialogProps) {
    const t = useT();
    if (!preview && !error) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
            <div
                role="dialog"
                aria-label={t('import.cues.title')}
                className="flex max-h-full w-full max-w-md flex-col overflow-y-auto rounded-md border border-line bg-panel p-6 text-ink shadow-lg"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-medium">{t('import.cues.title')}</h2>
                    <button
                        type="button"
                        data-import-cues-close
                        onClick={onClose}
                        className="rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                    >
                        {t('template.dialog.close')}
                    </button>
                </div>
                {error ? (
                    <p data-import-cues-error className="mt-3 text-xs text-red-500">
                        {t(error.key, error.params)}
                    </p>
                ) : (
                    preview && (
                        <div className="mt-3 space-y-2 text-xs">
                            <div data-import-cues-count className="text-sm text-ink">
                                {t('import.cues.count', { count: preview.cues.length })}
                            </div>
                            <div>
                                <div className="text-muted">{t('import.cues.lines')}</div>
                                <ul data-import-cues-preview className="mt-0.5 space-y-0.5">
                                    {preview.cues.slice(0, 3).map((cue, index) => (
                                        <li key={index} className="truncate border border-line px-1.5 py-0.5">
                                            {cue.text.split('\n')[0]}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            {preview.warnings.map((warning) => (
                                <div key={warning.key} data-import-cues-warning className="text-muted">
                                    {t(warning.key, warning.params)}
                                </div>
                            ))}
                            <div data-import-cues-replace className="text-muted">
                                {t('import.cues.replace')}
                            </div>
                            <div className="flex gap-2 pt-2">
                                <button type="button" data-import-cues-apply onClick={onApply} className={btnPrimary}>
                                    {t('import.cues.apply')}
                                </button>
                                <button
                                    type="button"
                                    data-import-cues-cancel
                                    onClick={onClose}
                                    className={btnSecondary}
                                >
                                    {t('template.dialog.cancel')}
                                </button>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

interface CardProps {
    id: string;
    name: string;
    description: string;
    pack: TemplatePack;
    onApply: (bundle: TextStyle) => void;
}

function TemplateCard({ id, name, description, pack, onApply }: CardProps) {
    const t = useT();
    return (
        <div data-template={id} className="flex flex-col gap-1 border border-line px-2 py-1.5 text-left">
            <span className="truncate text-xs text-ink">{name}</span>
            <span className="text-[10px] leading-tight text-muted">{description}</span>
            <button
                type="button"
                data-template-apply={id}
                onClick={() => onApply(pack.baseStyle)}
                className="mt-0.5 rounded-sm border border-accent px-2 py-0.5 text-xs text-accent hover:bg-accent/10"
            >
                {t('template.apply')}
            </button>
            {pack.presets.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {pack.presets.map((preset) => (
                        <button
                            key={preset.id}
                            type="button"
                            data-template-preset={`${id}:${preset.id}`}
                            title={preset.id}
                            onClick={() => onApply(presetBundle(preset))}
                            className="rounded-sm border border-line px-1.5 py-0.5 text-[10px] text-muted hover:text-ink"
                        >
                            {preset.id}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

interface Props {
    scope: TemplateScope;
    /** Resolved look (cue overrides included) for the export snapshot. */
    resolved: TextStyle;
    onApply: (bundle: TextStyle) => void;
    /** Replaces the document cues with an imported .srt/.ass/.prproj track. */
    onImportCues: (cues: ImportedCue[]) => void;
    /** False outside a project (dashboard library page): there is no cue document to import into. */
    allowSubtitleImport?: boolean;
}

export function TemplatesSection({ scope, resolved, onApply, onImportCues, allowSubtitleImport = true }: Props) {
    const t = useT();
    const inputRef = useRef<HTMLInputElement>(null);
    const [userPacks, setUserPacks] = useState<TemplatePack[]>(() => readUserPacks());
    const [preview, setPreview] = useState<ImportPreview | null>(null);
    const [error, setError] = useState<MessageKey | null>(null);
    const [subtitlePreview, setSubtitlePreview] = useState<SubtitlePreview | null>(null);
    const [subtitleError, setSubtitleError] = useState<SubtitleImportError | null>(null);
    const [showSave, setShowSave] = useState(false);
    const [saveName, setSaveName] = useState('');

    const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        const kind = allowSubtitleImport ? classifySubtitleImport(file.name) : null;
        if (kind) {
            const result = await importSubtitles(kind, new Uint8Array(await file.arrayBuffer()));
            if (result.ok) {
                setSubtitlePreview({ cues: result.cues, warnings: result.warnings });
                setSubtitleError(null);
            } else {
                setSubtitlePreview(null);
                setSubtitleError({ key: result.error, params: result.params });
            }
            return;
        }
        const result = importTemplate(file.name, await file.text());
        if (result.ok) {
            setPreview({ pack: result.pack, unmapped: result.unmapped });
            setError(null);
        } else {
            setPreview(null);
            setError(result.error);
        }
    };

    const exportSetup = () => {
        const pack = exportCurrentSetup(scope, resolved, t('template.export.name'));
        const url = URL.createObjectURL(new Blob([serializeTemplatePack(pack)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'subyourvid-setup.syvt.json';
        link.click();
        URL.revokeObjectURL(url);
    };

    const saveAsTemplate = () => {
        const name = saveName.trim();
        if (!name) return;
        setUserPacks(saveUserPack(exportCurrentSetup(scope, resolved, name)));
        setShowSave(false);
        setSaveName('');
    };

    return (
        <div>
            <div className="flex gap-1">
                <button
                    type="button"
                    data-template-import-button
                    onClick={() => inputRef.current?.click()}
                    className="flex-1 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                >
                    {t('template.import')}
                </button>
                <button
                    type="button"
                    data-template-export
                    onClick={exportSetup}
                    className="flex-1 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                >
                    {t('template.export')}
                </button>
                <button
                    type="button"
                    data-template-save-toggle
                    onClick={() => setShowSave((current) => !current)}
                    className="flex-1 rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink"
                >
                    {t('template.save')}
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    accept={allowSubtitleImport ? '.syvt.json,.prfpset,.srt,.ass,.ssa,.prproj' : '.syvt.json,.prfpset'}
                    data-template-import
                    aria-label={t('template.import')}
                    onChange={(event) => void onFile(event)}
                    className="hidden"
                />
            </div>
            {showSave && (
                <div className="mt-1 flex gap-1">
                    <input
                        type="text"
                        value={saveName}
                        onChange={(event) => setSaveName(event.target.value)}
                        placeholder={t('template.save.namePlaceholder')}
                        data-template-save-name
                        className="min-w-0 flex-1 rounded-sm border border-line bg-surface px-2 py-1 text-xs"
                    />
                    <button
                        type="button"
                        data-template-save-confirm
                        disabled={!saveName.trim()}
                        onClick={saveAsTemplate}
                        className={btnPrimary}
                    >
                        {t('template.save.confirm')}
                    </button>
                </div>
            )}
            <div className="mt-2 grid grid-cols-2 gap-1">
                {builtinTemplatePacks().map(({ id, pack }) => (
                    <TemplateCard
                        key={id}
                        id={id}
                        name={t(`template.pack.${id}` as MessageKey)}
                        description={t(`template.pack.${id}.desc` as MessageKey)}
                        pack={pack}
                        onApply={onApply}
                    />
                ))}
                {userPacks.map((pack) => (
                    <TemplateCard
                        key={pack.name}
                        id={`user:${pack.name}`}
                        name={pack.name}
                        description={pack.description}
                        pack={pack}
                        onApply={onApply}
                    />
                ))}
            </div>
            <ImportPreviewDialog
                preview={preview}
                error={error}
                onApply={() => {
                    if (!preview) return;
                    setUserPacks(saveUserPack(preview.pack));
                    onApply(packBundle(preview.pack));
                    setPreview(null);
                }}
                onClose={() => {
                    setPreview(null);
                    setError(null);
                }}
            />
            <SubtitleImportDialog
                preview={subtitlePreview}
                error={subtitleError}
                onApply={() => {
                    if (!subtitlePreview) return;
                    onImportCues(subtitlePreview.cues);
                    setSubtitlePreview(null);
                }}
                onClose={() => {
                    setSubtitlePreview(null);
                    setSubtitleError(null);
                }}
            />
        </div>
    );
}
