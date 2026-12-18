use laravel::http::File;
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::jobs::ExportVideo;
use crate::models::{Encoder, ExportJob, ExportKind, ExportStatus, Project};

#[laravel::input]
#[validate(anyone)]
#[serde(rename_all = "camelCase")]
pub struct StoreExportJobs {
    kinds: Vec<ExportKind>,
    #[validate(min_value(2), max_value(4320))]
    resolution_height: Option<i32>,
    #[validate(min_value(1), max_value(240))]
    fps: Option<i32>,
    encoder: Option<Encoder>,
    #[validate(min_value(0), max_value(51))]
    crf: Option<i32>,
    burn_subtitles: Option<bool>,
    burn_avatars: Option<bool>,
    separate_srt: Option<bool>,
}

/// Queue one video export per requested layout (Shorts / Landscape / Square),
/// all sharing the same request's resolution/fps/encoder/quality/burn options.
pub async fn store(
    project: Project,
    Valid(input): Valid<StoreExportJobs>,
) -> laravel::Result<(StatusCode, Json<Value>)> {
    let mut kinds = Vec::new();
    for kind in input.kinds {
        match kind {
            ExportKind::Mp4Shorts | ExportKind::Mp4Landscape | ExportKind::Mp4Square => {}
            other => invalid!("kinds" => format!("{other:?} is not a video export kind")),
        }
        if !kinds.contains(&kind) {
            kinds.push(kind);
        }
    }
    if kinds.is_empty() {
        invalid!("kinds" => "at least one video layout is required");
    }

    let mut jobs = Vec::new();
    for kind in kinds {
        let export_job = create!(ExportJob {
            project: &project,
            kind,
            resolution_height: input.resolution_height,
            fps: input.fps,
            encoder: input.encoder.unwrap_or(Encoder::Libx264),
            crf: input.crf.unwrap_or(20),
            burn_subtitles: input.burn_subtitles.unwrap_or(true),
            burn_avatars: input.burn_avatars.unwrap_or(true),
            separate_srt: input.separate_srt.unwrap_or(false),
        })
        .await?;
        ExportVideo {
            export_job: export_job.clone(),
        }
        .dispatch()
        .await?;
        jobs.push(body(project.id, &export_job));
    }
    Ok((StatusCode::ACCEPTED, Json(json!({ "jobs": jobs }))))
}

/// Export history for the project, newest first.
pub async fn index(project: Project) -> laravel::Result<Json<Value>> {
    let export_jobs = ExportJob::query()
        .filter(ExportJob::project_id.eq(project.id))
        .order_by(ExportJob::created_at.desc())
        .get()
        .await?;
    let jobs: Vec<Value> = export_jobs.iter().map(|job| body(project.id, job)).collect();
    Ok(Json(json!({ "jobs": jobs })))
}

/// Poll one export job: status, 0-100 progress, error when failed.
pub async fn show(project: Project, export_job: ExportJob) -> laravel::Result<Json<Value>> {
    let export_job = owned(&project, export_job)?;
    Ok(Json(body(project.id, &export_job)))
}

/// Serve the burned mp4 once its export is done.
pub async fn download(project: Project, export_job: ExportJob) -> laravel::Result<File> {
    let export_job = owned(&project, export_job)?;
    let ready = export_job.status == ExportStatus::Done;
    let path = if ready { export_job.output_path } else { None }.or_abort(404)?;
    let path = within_export_dir(&path).await.or_abort(404)?;
    Ok(File::download(path))
}

/// Resolves `path` and confirms it still sits inside the configured export
/// folder, so a stale or tampered `output_path` can never serve a file from
/// elsewhere on disk.
async fn within_export_dir(path: &str) -> Option<std::path::PathBuf> {
    let canonical = tokio::fs::canonicalize(path).await.ok()?;
    let settings = crate::support::settings::load().await.ok()?;
    let root = tokio::fs::canonicalize(crate::support::settings::export_dir(&settings))
        .await
        .ok()?;
    canonical.starts_with(&root).then_some(canonical)
}

pub(crate) fn owned(project: &Project, export_job: ExportJob) -> laravel::Result<ExportJob> {
    (export_job.project_id == project.id)
        .then_some(export_job)
        .or_abort(404)
}

fn body(project_id: u64, export_job: &ExportJob) -> Value {
    json!({
        "id": export_job.id,
        "kind": export_job.kind,
        "status": export_job.status,
        "progress": export_job.progress,
        "outputUrl": format!("/api/projects/{project_id}/export-jobs/{}/download", export_job.id),
        "error": export_job.error,
        "resolutionHeight": export_job.resolution_height,
        "fps": export_job.fps,
        "encoder": export_job.encoder,
        "crf": export_job.crf,
        "burnSubtitles": export_job.burn_subtitles,
        "burnAvatars": export_job.burn_avatars,
        "separateSrt": export_job.separate_srt,
    })
}
