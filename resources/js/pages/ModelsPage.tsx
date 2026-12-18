import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

import { DashboardShell } from '../components/dashboard/DashboardShell';
import { useT } from '../i18n';
import { btnPrimary, btnGhost } from '../lib/buttons';
import { loadProjects } from '../lib/projectApi';
import {
    downloadPercent,
    downloadPhase,
    formatMegabytes,
    formatSpeed,
    type DeviceInfo,
    type ModelStatus,
} from '../lib/transcribe';
import { useInterval } from '../lib/useInterval';

const POLL_MS = 1000;

/**
 * "Model AI" dashboard page: the artifact's sidebar nav links here, but the
 * artifact mockup only ever renders the Proyek (dashboard) route, so this
 * page's content isn't covered by a literal reference. Backed entirely by
 * the existing GET/POST/DELETE /api/models(/{model}/download) endpoints
 * the transcribe flow already uses (TranscribeDialog.tsx) -- no new backend.
 */
export default function ModelsPage() {
    const t = useT();
    const [search, setSearch] = useState('');
    const [projectCount, setProjectCount] = useState<number | null>(null);
    const [models, setModels] = useState<ModelStatus[]>([]);
    const [device, setDevice] = useState<DeviceInfo | null>(null);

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
            const body: { models: ModelStatus[]; device: DeviceInfo | null } = await response.json();
            setModels(body.models);
            setDevice(body.device);
        } catch {
            // keep the last snapshot; polling will retry
        }
    };

    useEffect(() => {
        void refreshModels();
    }, []);

    const anyDownloading = models.some((model) => downloadPhase(model.progress) === 'downloading');
    useInterval(() => void refreshModels(), anyDownloading ? POLL_MS : null);

    const download = async (name: string) => {
        await fetch(`/api/models/${name}/download`, { method: 'POST' });
        await refreshModels();
    };

    const cancel = async (name: string) => {
        await fetch(`/api/models/${name}/download`, { method: 'DELETE' });
        await refreshModels();
    };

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

                <div className="max-w-md divide-y divide-subtle rounded-md border border-line">
                    {models.map((model) => {
                        const phase = downloadPhase(model.progress);
                        return (
                            <div key={model.name} data-model-row={model.name} className="flex items-center gap-2 p-2.5">
                                <span className="min-w-0 flex-1 truncate font-mono text-sm">{model.name}</span>
                                {model.installed ? (
                                    <span className="text-xs text-success">{t('dashboard.modelsPage.installed')}</span>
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
            </DashboardShell>
        </>
    );
}
