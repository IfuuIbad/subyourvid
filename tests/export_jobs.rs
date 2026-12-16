use app::models::{ExportJob, ExportKind, ExportStatus, Project};
use laravel::model::{create, update};
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_queue_starts_empty(app: Application) -> laravel::Result<()> {
    let body = app.get("/api/export-jobs").await.assert_ok().json();
    assert_eq!(body["jobs"], json!([]));
    Ok(())
}

#[laravel::test]
async fn it_lists_jobs_across_projects_with_their_project_name_newest_first(app: Application) -> laravel::Result<()> {
    let project_a = create!(Project::factory() { name: "Interview A" }).await?;
    let project_b = create!(Project::factory() { name: "Interview B" }).await?;
    let job_a = create!(ExportJob::factory() { project: &project_a, kind: ExportKind::Mp4Landscape }).await?;
    let job_b = create!(ExportJob::factory() { project: &project_b, kind: ExportKind::Mp4Shorts }).await?;

    let body = app.get("/api/export-jobs").await.assert_ok().json();
    let jobs = body["jobs"].as_array().unwrap();
    assert_eq!(jobs.len(), 2);
    assert_eq!(jobs[0]["id"], json!(job_b.id));
    assert_eq!(jobs[0]["projectId"], json!(project_b.id));
    assert_eq!(jobs[0]["projectName"], json!("Interview B"));
    assert_eq!(jobs[0]["kind"], json!("mp4_shorts"));
    assert_eq!(jobs[1]["id"], json!(job_a.id));
    assert_eq!(jobs[1]["projectName"], json!("Interview A"));
    Ok(())
}

#[laravel::test]
async fn it_reports_progress_and_download_links_per_status(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;
    let mut done = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Landscape }).await?;
    update!(done {
        status: ExportStatus::Done,
        progress: 100,
        output_path: Some("out.mp4".to_string()),
    })
    .await?;
    let mut failed = create!(ExportJob::factory() { project: &project, kind: ExportKind::Mp4Shorts }).await?;
    update!(failed {
        status: ExportStatus::Failed,
        error: Some("ffmpeg crashed".to_string()),
    })
    .await?;

    let body = app.get("/api/export-jobs").await.assert_ok().json();
    let jobs = body["jobs"].as_array().unwrap();
    let done_entry = jobs.iter().find(|job| job["id"] == json!(done.id)).unwrap();
    assert_eq!(done_entry["status"], json!("done"));
    assert_eq!(done_entry["progress"], json!(100));
    assert_eq!(
        done_entry["outputUrl"],
        json!(format!("/api/projects/{}/export-jobs/{}/download", project.id, done.id))
    );
    let failed_entry = jobs.iter().find(|job| job["id"] == json!(failed.id)).unwrap();
    assert_eq!(failed_entry["status"], json!("failed"));
    assert_eq!(failed_entry["error"], json!("ffmpeg crashed"));
    Ok(())
}
