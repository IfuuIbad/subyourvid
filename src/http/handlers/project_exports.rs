use laravel::http::Download;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

use crate::http::handlers::project_subtitles;
use crate::models::Project;
use crate::services::export_files;
use crate::support::subtitle::ass::{self, AssLayout};
use crate::support::subtitle::style::TextStyle;

#[derive(Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExportFormat {
    Srt,
    Vtt,
    Ass,
}

#[laravel::query]
pub struct ExportQuery {
    pub format: ExportFormat,
}

/// Downloads the current subtitle document as an SRT, VTT, or ASS file.
pub async fn show(project: Project, Query(query): Query<ExportQuery>) -> laravel::Result<Download> {
    let document = project_subtitles::load_document(&project).await?;
    let (name, contents) = match query.format {
        ExportFormat::Srt => ("subtitle.srt", export_files::to_srt(&document)),
        ExportFormat::Vtt => ("subtitle.vtt", export_files::to_vtt(&document)),
        // Base style has no backend persistence yet; per-cue overrides still apply.
        ExportFormat::Ass => (
            "subtitle.ass",
            ass::render(
                &document,
                &TextStyle::default(),
                AssLayout::shorts(project.height > project.width),
            ),
        ),
    };
    Ok(Download::new(name, contents))
}
