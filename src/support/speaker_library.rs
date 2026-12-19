use std::time::{SystemTime, UNIX_EPOCH};

use laravel::storage::{self, NotFound};
use serde::{Deserialize, Serialize};

/// A reusable speaker identity (name + color + optional avatar), independent of any one
/// project. Kept as a single JSON file via the "app" disk, mirroring
/// `support::transcription`'s per-project status files -- there is no existing precedent
/// in this app for a JSON-typed DB column, so disk-backed JSON is the established way to
/// persist a small structured value that isn't a relational row.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LibrarySpeaker {
    pub id: u64,
    pub name: String,
    pub color: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub avatar_path: Option<String>,
    pub created_at_ms: u64,
}

const PATH: &str = "speaker-library.json";

pub async fn list() -> laravel::Result<Vec<LibrarySpeaker>> {
    match storage::disk("app")?.json::<Vec<LibrarySpeaker>>(PATH).await {
        Ok(speakers) => Ok(speakers),
        Err(error) if error.is::<NotFound>() => Ok(Vec::new()),
        Err(error) => Err(error),
    }
}

pub async fn create(name: String, color: String) -> laravel::Result<LibrarySpeaker> {
    let mut speakers = list().await?;
    let id = speakers.iter().map(|speaker| speaker.id).max().unwrap_or(0) + 1;
    let speaker = LibrarySpeaker {
        id,
        name,
        color,
        avatar_path: None,
        created_at_ms: now_ms(),
    };
    speakers.push(speaker.clone());
    save(&speakers).await?;
    Ok(speaker)
}

pub async fn update(id: u64, name: String, color: String) -> laravel::Result<Option<LibrarySpeaker>> {
    let mut speakers = list().await?;
    let Some(speaker) = speakers.iter_mut().find(|speaker| speaker.id == id) else {
        return Ok(None);
    };
    speaker.name = name;
    speaker.color = color;
    let updated = speaker.clone();
    save(&speakers).await?;
    Ok(Some(updated))
}

pub async fn delete(id: u64) -> laravel::Result<bool> {
    let mut speakers = list().await?;
    let before = speakers.len();
    speakers.retain(|speaker| speaker.id != id);
    let removed = speakers.len() != before;
    if removed {
        save(&speakers).await?;
    }
    Ok(removed)
}

pub async fn set_avatar_path(id: u64, avatar_path: Option<String>) -> laravel::Result<bool> {
    let mut speakers = list().await?;
    let Some(speaker) = speakers.iter_mut().find(|speaker| speaker.id == id) else {
        return Ok(false);
    };
    speaker.avatar_path = avatar_path;
    save(&speakers).await?;
    Ok(true)
}

async fn save(speakers: &[LibrarySpeaker]) -> laravel::Result<()> {
    let disk = storage::disk("app")?;
    let tmp = format!("{PATH}.tmp");
    disk.put(&tmp, serde_json::to_string_pretty(speakers)?).await?;
    disk.move_to(&tmp, PATH).await?;
    Ok(())
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_millis() as u64
}
