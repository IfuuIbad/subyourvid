use laravel::http::File;
use laravel::prelude::*;

use crate::models::Project;

/// Serve the first-frame thumbnail generated on upload; 404 for projects that predate it.
pub async fn show(project: Project) -> laravel::Result<File> {
    let path = project.thumbnail_path.or_abort(404)?;
    Ok(File::new(path))
}
