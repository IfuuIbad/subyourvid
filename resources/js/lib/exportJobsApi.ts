// Thin client for the cross-project export queue (src/http/handlers/export_jobs.rs).
import type { ExportJob } from './export';

export interface ExportQueueJob extends ExportJob {
    projectId: number;
    projectName: string;
    createdAt: string;
}

export async function loadExportQueue(): Promise<ExportQueueJob[]> {
    const response = await fetch('/api/export-jobs');
    if (!response.ok) throw new Error(`export queue load failed: ${response.status}`);
    const body = (await response.json()) as { jobs: ExportQueueJob[] };
    return body.jobs;
}
