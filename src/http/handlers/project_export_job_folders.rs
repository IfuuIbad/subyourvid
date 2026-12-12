use std::path::Path;

use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::project_export_jobs::owned;
use crate::models::{ExportJob, ExportStatus, Project};

/// Opens Explorer with the finished export selected, so users never need to
/// download a file that's already on their own disk.
pub async fn store(project: Project, export_job: ExportJob) -> laravel::Result<Json<Value>> {
    let export_job = owned(&project, export_job)?;
    let ready = export_job.status == ExportStatus::Done;
    let path = if ready { export_job.output_path } else { None }.or_abort(404)?;
    let opened = open_in_explorer(Path::new(&path));
    Ok(Json(json!({ "opened": opened, "path": path })))
}

#[cfg(windows)]
fn open_in_explorer(path: &Path) -> bool {
    std::process::Command::new("explorer.exe")
        .arg(format!("/select,{}", path.display()))
        .spawn()
        .is_ok()
}

/// No Explorer outside Windows; the client falls back to showing the path as text.
#[cfg(not(windows))]
fn open_in_explorer(_path: &Path) -> bool {
    false
}
