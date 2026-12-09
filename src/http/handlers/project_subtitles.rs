use laravel::prelude::*;
use laravel::storage::{self, NotFound};
use laravel::validation::invalid;

use crate::models::Project;
use crate::support::subtitle::document::SubtitleDocument;
use crate::support::subtitle::frame::Fps;

pub async fn show(project: Project) -> laravel::Result<Response> {
    let document = load_document(&project).await?;
    response(&document)
}

pub async fn update(project: Project, request: Request) -> laravel::Result<Response> {
    let raw = request.content().or_abort(400)?;
    let document: SubtitleDocument = match serde_json::from_slice(raw) {
        Ok(document) => document,
        Err(error) => invalid!("document" => error.to_string()),
    };
    if let Err(error) = document.validate() {
        invalid!("document" => error.to_string());
    }
    save_document(project.id, &document).await?;
    response(&document)
}

/// Last-write-wins: each PUT replaces the whole document, and every response
/// carries the document version in `documentVersion`.
fn response(document: &SubtitleDocument) -> laravel::Result<Response> {
    Ok(Json(serde_json::to_value(document)?).with_header("documentVersion", document.version.to_string()))
}

pub(crate) async fn load_document(project: &Project) -> laravel::Result<SubtitleDocument> {
    match storage::disk("app")?
        .json::<SubtitleDocument>(&subtitle_path(project.id))
        .await
    {
        Ok(document) => Ok(document),
        Err(error) if error.is::<NotFound>() => {
            let fps = project_fps(project).or_abort(500)?;
            let document = SubtitleDocument::new(fps);
            save_document(project.id, &document).await?;
            Ok(document)
        }
        Err(error) => Err(error),
    }
}

/// Write via a temp file + move so a crash can never leave a half-written document.
pub(crate) async fn save_document(project_id: u64, document: &SubtitleDocument) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let path = subtitle_path(project_id);
    let tmp = format!("{path}.tmp");
    disk.put(&tmp, serde_json::to_string_pretty(document)?).await?;
    disk.move_to(&tmp, &path).await?;
    Ok(())
}

fn project_fps(project: &Project) -> Option<Fps> {
    let numerator = u32::try_from(project.fps_num).ok()?;
    let denominator = u32::try_from(project.fps_den).ok()?;
    Fps::new(numerator, denominator)
}

pub(crate) fn subtitle_path(project_id: u64) -> String {
    format!("projects/{project_id}/subtitle.json")
}
