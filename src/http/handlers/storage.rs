use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{ExportJob, ExportStatus, Project};

/// Disk usage for the dashboard's storage meter: how many bytes the app's own source videos
/// take up, and which of those projects are eligible to have theirs freed (see
/// `project_videos::destroy`). A project whose video is already freed, or whose upload never
/// landed, has nothing to report and is left out of `projects`.
pub async fn usage() -> laravel::Result<Json<Value>> {
    let projects = Project::query().order_by(Project::created_at.desc()).get().await?;
    let mut items = Vec::new();
    let mut total_bytes: u64 = 0;
    for project in &projects {
        let video_bytes = file_size(&project.video_path);
        total_bytes += video_bytes;
        if video_bytes == 0 {
            continue;
        }
        items.push(json!({
            "id": project.id,
            "name": project.name,
            "videoBytes": video_bytes,
            "canFreeSpace": has_finished_export(project.id).await?,
        }));
    }
    Ok(Json(json!({ "totalBytes": total_bytes, "projects": items })))
}

fn file_size(path: &str) -> u64 {
    std::fs::metadata(path).map(|metadata| metadata.len()).unwrap_or(0)
}

async fn has_finished_export(project_id: u64) -> laravel::Result<bool> {
    Ok(ExportJob::query()
        .filter(ExportJob::project_id.eq(project_id))
        .filter(ExportJob::status.eq(ExportStatus::Done))
        .first()
        .await?
        .is_some())
}
