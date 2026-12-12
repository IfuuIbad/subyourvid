use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::http::handlers::{project_subtitles, project_timelines};
use crate::models::{ExportJob, ExportStatus, Project};
use crate::services::export_video;
use crate::support::settings;

#[derive(Queueable)]
pub struct ExportVideo {
    pub export_job: ExportJob,
}

/// The queue timeout is a backstop; a healthy encode closes the row through
/// `export_video::run` long before it.
#[job(timeout = 2.hours())]
impl ExportVideo {
    pub async fn handle(self) -> laravel::Result<()> {
        let mut export_job = self.export_job;
        let project = Project::find_or_fail(export_job.project_id).await?;
        let timeline = project_timelines::load_timeline(&project).await?;
        let document = project_subtitles::load_document(&project).await?;
        let base_style = document.base_style.clone().unwrap_or_default();
        let output_dir = settings::export_dir(&settings::load().await?);
        export_video::run(
            &mut export_job,
            &project,
            &timeline,
            &document,
            &base_style,
            &output_dir,
        )
        .await
    }

    /// Closes the row when the attempt dies before `run` can, e.g. on timeout.
    async fn failed(self, error: &laravel::Error) -> laravel::Result<()> {
        let mut export_job = self.export_job;
        update!(export_job {
            status: ExportStatus::Failed,
            error: error.to_string(),
        })
        .await?;
        Ok(())
    }
}
