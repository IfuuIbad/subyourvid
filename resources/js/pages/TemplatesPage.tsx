import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

import { DashboardShell } from '../components/dashboard/DashboardShell';
import { TemplatesSection } from '../components/editor/TemplatesSection';
import { useT } from '../i18n';
import { loadProjects } from '../lib/projectApi';
import { setDefaultStartingStyle } from '../lib/templates';
import { defaultTextStyle } from '../../../lib/style';

/**
 * "Templat" dashboard page: the artifact's sidebar nav links here, but the
 * artifact mockup only ever renders the Proyek (dashboard) route, so this
 * page's content isn't covered by a literal reference -- it reuses the real
 * editor TemplatesSection component instead of inventing new UI. Applying a
 * template here has no open project to restyle, so it sets the default
 * starting style new uploads get instead (see lib/upload.ts + Dashboard.tsx).
 */
export default function TemplatesPage() {
    const t = useT();
    const [search, setSearch] = useState('');
    const [projectCount, setProjectCount] = useState<number | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        loadProjects()
            .then((projects) => setProjectCount(projects.length))
            .catch(() => {
                // nav badge stays empty; not critical path for this page
            });
    }, []);

    return (
        <>
            <Head title={t('dashboard.templatesPage.title')} />
            <DashboardShell active="templates" search={search} onSearchChange={setSearch} projectCount={projectCount}>
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">{t('dashboard.templatesPage.title')}</h1>
                    <p className="mt-1 text-xs text-muted">{t('dashboard.templatesPage.hint')}</p>
                </div>
                {message && <p className="text-xs text-secondary">{message}</p>}
                <div className="max-w-md rounded-md border border-line bg-panel p-3">
                    <TemplatesSection
                        scope="base"
                        resolved={defaultTextStyle()}
                        allowSubtitleImport={false}
                        onApply={(bundle) => {
                            setDefaultStartingStyle(bundle);
                            setMessage(t('dashboard.templatesPage.applied'));
                        }}
                        onImportCues={() => {
                            // no open document on this page; subtitle import is disabled above
                        }}
                    />
                </div>
            </DashboardShell>
        </>
    );
}
