import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

import { DashboardShell } from '../components/dashboard/DashboardShell';
import { useT } from '../i18n';
import { btnDangerSolid, btnGhost, btnPrimary, btnSecondary } from '../lib/buttons';
import { loadProjects } from '../lib/projectApi';
import {
    downloadPercent,
    downloadPhase,
    formatMegabytes,
    formatSpeed,
    uninstallBlockedReason,
    type DeviceInfo,
    type ModelStatus,
} from '../lib/transcribe';
import { useInterval } from '../lib/useInterval';

const POLL_MS = 1000;

/**
 * "Model AI" dashboard page: the artifact's sidebar nav links here, but the
 * artifact mockup only ever renders the Proyek (dashboard) route, so this
 * page's content isn't covered by a literal reference. Backed by the
 * GET/POST/PUT/DELETE /api/models(/{model}(/download|/default)) endpoints;
 * the transcribe flow's picker (TranscribeDialog.tsx) shares the same GET.
 */
export default function ModelsPage() {
    const t = useT();
    const [search, setSearch] = useState('');
    const [projectCount, setProjectCount] = useState<number | null>(null);
    const [models, setModels] = useState<ModelStatus[]>([]);
    const [device, setDevice] = useState<DeviceInfo | null>(null);
    const [diskUsageBytes, setDiskUsageBytes] = useState(0);
    const [pendingUninstall, setPendingUninstall] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    useEffect(() => {
        loadProjects()
            .then((projects) => setProjectCount(projects.length))
            .catch(() => {
                // nav badge stays empty; not critical path for this page
            });
    }, []);

    const refreshModels = async () => {
        try {
            const response = await fetch('/api/models');
            if (!response.ok) return;
            const body: { models: ModelStatus[]; device: DeviceInfo | null; diskUsageBytes: number } =
                await response.json();
            setModels(body.models);
            setDevice(body.device);
            setDiskUsageBytes(body.diskUsageBytes);
        } catch {
            // keep the last snapshot; polling will retry
        }
    };

    useEffect(() => {
        void refreshModels();
    }, []);

    const anyDownloading = models.some((model) => downloadPhase(model.progress) === 'downloading');
    useInterval(() => void refreshModels(), anyDownloading ? POLL_MS : null);

    const runAction = async (request: () => Promise<Response>) => {
        setActionError(null);
        try {
            const response = await request();
            if (!response.ok) {
                setActionError(response.status === 422 ? 'blocked' : 'failed');
                return;
            }
            await refreshModels();
        } catch {
            setActionError('failed');
        }
    };

    const download = (name: string) => runAction(() => fetch(`/api/models/${name}/download`, { method: 'POST' }));
    const cancel = (name: string) => runAction(() => fetch(`/api/models/${name}/download`, { method: 'DELETE' }));
    const repair = (name: string) => runAction(() => fetch(`/api/models/${name}/download`, { method: 'PUT' }));
    const setDefault = (name: string) => runAction(() => fetch(`/api/models/${name}/default`, { method: 'PUT' }));
    const uninstall = async (name: string) => {
        setPendingUninstall(null);
        await runAction(() => fetch(`/api/models/${name}`, { method: 'DELETE' }));
    };

    const pendingModel = models.find((model) => model.name === pendingUninstall) ?? null;

    return (
        <>
            <Head title={t('dashboard.modelsPage.title')} />
            <DashboardShell active="models" search={search} onSearchChange={setSearch} projectCount={projectCount}>
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">{t('dashboard.modelsPage.title')}</h1>
                    <p className="mt-1 text-xs text-muted">{t('dashboard.modelsPage.hint')}</p>
                </div>

                <p className="text-xs text-secondary">
                    {t('dashboard.modelsPage.device')}:{' '}
                    {device
                        ? t(device.backend === 'vulkan' ? 'dashboard.device.gpu' : 'dashboard.device.cpu', {
                              name: device.name,
                          })
                        : t('dashboard.modelsPage.deviceNone')}
                </p>
                <p data-models-disk-usage className="text-xs text-secondary">
                    {t('dashboard.modelsPage.diskUsage', { size: formatMegabytes(diskUsageBytes) })}
                </p>

                {actionError && (
                    <p
                        data-models-action-error
                        className="max-w-md rounded-sm border border-danger/40 bg-danger/10 px-2 py-1.5 text-xs text-danger"
                    >
                        {t(
                            actionError === 'blocked'
                                ? 'dashboard.modelsPage.actionBlocked'
                                : 'dashboard.modelsPage.actionFailed',
                        )}
                    </p>
                )}

                <div className="max-w-md divide-y divide-subtle rounded-md border border-line">
                    {models.map((model) => {
                        const phase = downloadPhase(model.progress);
                        const blocked = uninstallBlockedReason(model, models);
                        return (
                            <div
                                key={model.name}
                                data-model-row={model.name}
                                className="flex flex-wrap items-center gap-2 p-2.5"
                            >
                                <span className="min-w-0 flex-1 truncate font-mono text-sm">{model.name}</span>
                                {model.default && (
                                    <span data-model-default={model.name} className="text-xs text-accent">
                                        {t('dashboard.modelsPage.default')}
                                    </span>
                                )}
                                {model.installed ? (
                                    <>
                                        <span className="text-xs text-success">
                                            {t('dashboard.modelsPage.installed')}
                                            {model.sizeBytes !== null && ` · ${formatMegabytes(model.sizeBytes)}`}
                                        </span>
                                        {!model.default && (
                                            <button
                                                type="button"
                                                data-model-set-default={model.name}
                                                onClick={() => void setDefault(model.name)}
                                                className={btnGhost}
                                            >
                                                {t('dashboard.modelsPage.setDefault')}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            data-model-repair={model.name}
                                            onClick={() => void repair(model.name)}
                                            disabled={phase === 'downloading'}
                                            className={btnGhost}
                                        >
                                            {t('dashboard.modelsPage.repair')}
                                        </button>
                                        <button
                                            type="button"
                                            data-model-uninstall={model.name}
                                            onClick={() => setPendingUninstall(model.name)}
                                            disabled={blocked !== null}
                                            title={
                                                blocked
                                                    ? t(
                                                          blocked === 'downloading'
                                                              ? 'dashboard.modelsPage.uninstallBlockedDownloading'
                                                              : 'dashboard.modelsPage.uninstallBlockedLastDefault',
                                                      )
                                                    : undefined
                                            }
                                            className={btnDangerSolid}
                                        >
                                            {t('dashboard.modelsPage.uninstall')}
                                        </button>
                                    </>
                                ) : phase === 'downloading' ? (
                                    <>
                                        <span className="font-mono text-xs text-muted">
                                            {t('dashboard.modelsPage.downloading', {
                                                percent: downloadPercent(model.progress),
                                            })}
                                            {model.progress &&
                                                ` · ${formatMegabytes(model.progress.bytesDownloaded)} · ${formatSpeed(model.progress.bytesPerSecond)}`}
                                        </span>
                                        <button
                                            type="button"
                                            data-model-cancel={model.name}
                                            onClick={() => void cancel(model.name)}
                                            className={btnGhost}
                                        >
                                            {t('dashboard.modelsPage.cancel')}
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-xs text-muted">
                                            {t('dashboard.modelsPage.notInstalled')}
                                        </span>
                                        <button
                                            type="button"
                                            data-model-download={model.name}
                                            onClick={() => void download(model.name)}
                                            className={btnPrimary}
                                        >
                                            {t('dashboard.modelsPage.download')}
                                        </button>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <p className="max-w-md text-xs text-muted">{t('dashboard.modelsPage.updateLimitNote')}</p>
            </DashboardShell>

            {pendingModel && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6">
                    <div
                        role="dialog"
                        aria-label={t('dashboard.modelsPage.confirmUninstallTitle', { model: pendingModel.name })}
                        data-confirm-uninstall-model
                        className="w-full max-w-sm rounded-md border border-danger/60 bg-panel p-6 text-ink shadow-e2"
                    >
                        <h2 className="text-sm font-semibold text-danger">
                            {t('dashboard.modelsPage.confirmUninstallTitle', { model: pendingModel.name })}
                        </h2>
                        <p className="mt-2 text-xs text-muted">{t('dashboard.modelsPage.confirmUninstallBody')}</p>
                        <div className="mt-4 flex gap-2">
                            <button
                                type="button"
                                autoFocus
                                data-confirm-uninstall-cancel
                                onClick={() => setPendingUninstall(null)}
                                className={btnSecondary}
                            >
                                {t('dashboard.modelsPage.confirmUninstallCancel')}
                            </button>
                            <button
                                type="button"
                                data-confirm-uninstall-confirm
                                onClick={() => void uninstall(pendingModel.name)}
                                className={btnDangerSolid}
                            >
                                {t('dashboard.modelsPage.confirmUninstallConfirm')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
