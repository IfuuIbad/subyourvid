use laravel::http::File;

use crate::models::Project;

/// Serve the uploaded source video inline; `File` answers range requests so the player can seek.
pub async fn show(project: Project) -> File {
    File::new(project.video_path)
}
