use std::time::Duration;

use laravel::http::File;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{ExportJob, ExportStatus, Project};

/// Serve the uploaded source video inline; `File` answers range requests so the player can seek.
pub async fn show(project: Project) -> File {
    File::new(project.video_path)
}

/// Deletes just the local source video (keeps the thumbnail, subtitle document, and export
/// history) to free disk once a project has a finished export elsewhere. The editor's player
/// goes blank afterwards, but the project stays browsable and its exports stay downloadable.
/// Requires a finished export so a user can't free the only copy of a video they haven't
/// exported yet.
pub async fn destroy(project: Project) -> laravel::Result<StatusCode> {
    let exported = ExportJob::query()
        .filter(ExportJob::project_id.eq(project.id))
        .filter(ExportJob::status.eq(ExportStatus::Done))
        .first()
        .await?
        .is_some();
    if !exported {
        invalid!("video" => "export this project before freeing its source video");
    }
    remove_when_unlocked(&project.video_path)?;
    Ok(StatusCode::NO_CONTENT)
}

/// Windows can briefly hold the video open (the player, antivirus, or search indexing); see
/// `projects::copy_when_unlocked` for the same race on upload. Retry past the transient
/// lock/sharing-violation codes (5, 32, 33); a file already gone is not an error.
fn remove_when_unlocked(path: &str) -> std::io::Result<()> {
    let mut last_error = None;
    for _ in 0..20 {
        match std::fs::remove_file(path) {
            Ok(()) => return Ok(()),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
            Err(error) if matches!(error.raw_os_error(), Some(5) | Some(32) | Some(33)) => {
                last_error = Some(error);
            }
            Err(error) => return Err(error),
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    Err(last_error.unwrap())
}
