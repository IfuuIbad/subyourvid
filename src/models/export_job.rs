use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::Project;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExportKind {
    Srt,
    Vtt,
    Ass,
    Mp4Shorts,
    Mp4Landscape,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExportStatus {
    Queued,
    Running,
    Done,
    Failed,
}

#[model]
pub struct ExportJob {
    pub id: u64,
    pub project_id: u64,
    pub kind: ExportKind,
    #[default]
    pub status: ExportStatus,
    #[default]
    pub progress: i32,
    pub output_path: Option<String>,
    pub error: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
}

#[factory(ExportJob)]
pub struct ExportJobFactory;

impl ExportJobFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<ExportJob> {
        create!(ExportJob {
            project: Project::factory(),
            kind: ExportKind::Srt,
        })
    }
}
