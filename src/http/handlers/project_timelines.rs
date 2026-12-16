use laravel::prelude::*;
use laravel::storage::{self, NotFound};
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::models::Project;
use crate::support::timeline::{Segment, Timeline};

#[laravel::input]
#[validate(anyone)]
pub struct UpdateTimeline {
    pub segments: Vec<SegmentInput>,
}

#[laravel::input]
#[serde(rename_all = "camelCase")]
pub struct SegmentInput {
    pub id: u64,
    pub source_in: i64,
    pub source_out: i64,
}

pub async fn show(project: Project) -> laravel::Result<Json<Value>> {
    let timeline = load_timeline(&project).await?;
    Ok(Json(body(&timeline)))
}

pub async fn update(project: Project, Valid(input): Valid<UpdateTimeline>) -> laravel::Result<Json<Value>> {
    let segments = input
        .segments
        .into_iter()
        .map(|segment| Segment {
            id: segment.id,
            source_in: segment.source_in,
            source_out: segment.source_out,
        })
        .collect();
    let timeline = match Timeline::from_segments(segments) {
        Ok(timeline) => timeline,
        Err(error) => {
            invalid!("segments" => error.to_string());
        }
    };
    if timeline
        .segments
        .iter()
        .any(|segment| segment.source_out > project.duration_frames)
    {
        invalid!("segments" => format!(
            "segment bounds must not exceed the project duration of {} frames",
            project.duration_frames
        ));
    }
    save_timeline(project.id, &timeline).await?;
    Ok(Json(body(&timeline)))
}

fn body(timeline: &Timeline) -> Value {
    json!({ "segments": timeline.segments, "totalFrames": timeline.total_frames() })
}

pub(crate) async fn load_timeline(project: &Project) -> laravel::Result<Timeline> {
    match storage::disk("app")?.json::<Timeline>(&timeline_path(project.id)).await {
        Ok(timeline) => Ok(timeline),
        Err(error) if error.is::<NotFound>() => {
            let timeline = Timeline::default_from(project.duration_frames)?;
            save_timeline(project.id, &timeline).await?;
            Ok(timeline)
        }
        Err(error) => Err(error),
    }
}

/// Write via a temp file + move so a crash can never leave a half-written timeline.
pub(crate) async fn save_timeline(project_id: u64, timeline: &Timeline) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let path = timeline_path(project_id);
    let tmp = format!("{path}.tmp");
    disk.put(&tmp, serde_json::to_string_pretty(timeline)?).await?;
    disk.move_to(&tmp, &path).await?;
    Ok(())
}

fn timeline_path(project_id: u64) -> String {
    format!("projects/{project_id}/timeline.json")
}
