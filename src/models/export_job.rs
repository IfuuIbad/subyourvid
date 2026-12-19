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
    Mp4Square,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ExportStatus {
    Queued,
    Running,
    Done,
    Failed,
}

/// ffmpeg video codec a burn job renders with. `H264Nvenc` only actually runs
/// on a machine with the Vulkan loader present (see `services::whisper::gpu_hint`
/// and `services::export_video`'s own fallback to `Libx264` on an encode failure).
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Encoder {
    Libx264,
    H264Nvenc,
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
    /// Output height override; `None` keeps the layout's native height. Width
    /// is derived from the layout's aspect ratio, so this can never distort it.
    pub resolution_height: Option<i32>,
    /// Output frame rate override; `None` keeps the source's frame rate.
    pub fps: Option<i32>,
    #[default]
    pub encoder: Encoder,
    #[default]
    pub crf: i32,
    #[default]
    pub burn_subtitles: bool,
    #[default]
    pub burn_avatars: bool,
    #[default]
    pub separate_srt: bool,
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
