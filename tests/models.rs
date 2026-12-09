use app::models::{ExportJob, ExportStatus, Project};
use laravel::model::{create, update};
use laravel::testing::prelude::*;

#[laravel::test]
async fn a_project_and_its_export_job_persist_and_read_back(_app: Application) -> laravel::Result<()> {
    let project = create!(Project::factory() { name: "My Clip" }).await?;
    let job = ExportJob::factory().for_(ExportJob::project, &project).create().await?;

    let project = Project::find_or_fail(project.id).await?;
    assert_eq!(project.name, "My Clip");
    assert_eq!(project.fps_den, 1);
    assert!(project.subtitle_doc_path.is_none());

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.project_id, project.id);
    assert_eq!(job.status, ExportStatus::Queued);
    assert_eq!(job.progress, 0);
    assert!(job.output_path.is_none());

    Ok(())
}

#[laravel::test]
async fn an_export_job_status_and_progress_can_be_updated(_app: Application) -> laravel::Result<()> {
    let mut job = ExportJob::factory().create().await?;

    update!(job {
        status: ExportStatus::Done,
        progress: 100,
        output_path: "storage/app/exports/out.srt",
    })
    .await?;

    let job = ExportJob::find_or_fail(job.id).await?;
    assert_eq!(job.status, ExportStatus::Done);
    assert_eq!(job.progress, 100);
    assert_eq!(job.output_path.as_deref(), Some("storage/app/exports/out.srt"));

    Ok(())
}
