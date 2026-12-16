use std::collections::HashMap;

use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{ExportJob, Project};

/// Cross-project render queue for the dashboard's export history panel: every export job,
/// newest first, with the owning project's name attached so a job reads on its own without
/// visiting that project. Mirrors `project_export_jobs::index`'s per-project version but
/// isn't scoped to one project, so it lives in its own handler rather than being bolted
/// onto that resource.
pub async fn index() -> laravel::Result<Json<Value>> {
    let export_jobs = ExportJob::query().order_by(ExportJob::created_at.desc()).get().await?;
    let projects = Project::query().get().await?;
    let names: HashMap<u64, &str> = projects
        .iter()
        .map(|project| (project.id, project.name.as_str()))
        .collect();

    let jobs: Vec<Value> = export_jobs
        .iter()
        .map(|job| {
            json!({
                "id": job.id,
                "projectId": job.project_id,
                "projectName": names.get(&job.project_id).copied().unwrap_or("?"),
                "kind": job.kind,
                "status": job.status,
                "progress": job.progress,
                "outputUrl": format!("/api/projects/{}/export-jobs/{}/download", job.project_id, job.id),
                "error": job.error,
                "createdAt": job.created_at,
            })
        })
        .collect();
    Ok(Json(json!({ "jobs": jobs })))
}
