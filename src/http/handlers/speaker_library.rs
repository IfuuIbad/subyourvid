use std::fs;
use std::path::{Path, PathBuf};
use std::time::Duration;

use laravel::config::Section;
use laravel::http::{File, UploadedFile};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::Storage;
use crate::support::speaker_library::{self, LibrarySpeaker};

#[laravel::input]
#[validate(anyone)]
pub struct StoreSpeaker {
    #[validate(required, max_length(80))]
    name: String,
    #[validate(required)]
    color: String,
}

#[derive(serde::Deserialize)]
pub struct SpeakerParam {
    speaker: u64,
}

/// Every saved speaker identity, newest first -- callers reuse these across projects
/// instead of re-tagging a name/color/avatar for every new interview or podcast.
pub async fn index() -> laravel::Result<Json<Value>> {
    let mut speakers = speaker_library::list().await?;
    speakers.sort_by_key(|speaker| std::cmp::Reverse(speaker.created_at_ms));
    Ok(Json(
        json!({ "speakers": speakers.iter().map(body).collect::<Vec<_>>() }),
    ))
}

pub async fn store(Valid(input): Valid<StoreSpeaker>) -> laravel::Result<(StatusCode, Json<Value>)> {
    let speaker = speaker_library::create(input.name, input.color).await?;
    Ok((StatusCode::CREATED, Json(body(&speaker))))
}

pub async fn update(
    Params(params): Params<SpeakerParam>,
    Valid(input): Valid<StoreSpeaker>,
) -> laravel::Result<Json<Value>> {
    let speaker = speaker_library::update(params.speaker, input.name, input.color)
        .await?
        .or_abort(404)?;
    Ok(Json(body(&speaker)))
}

pub async fn destroy(Params(params): Params<SpeakerParam>) -> laravel::Result<StatusCode> {
    speaker_library::delete(params.speaker)
        .await?
        .then_some(())
        .or_abort(404)?;
    Ok(StatusCode::NO_CONTENT)
}

#[laravel::input]
#[validate(anyone)]
pub struct UploadAvatar {
    #[validate(required, mimes("image/png", "image/webp"), max_kilobytes(4096))]
    avatar: UploadedFile,
}

/// Stores the avatar image and records its path on the library entry. The project-scoped
/// avatar endpoints (`project_avatars`) are untouched by this -- reusing a library
/// speaker's avatar in a project is the caller's job: fetch this image, then upload it
/// through the normal per-project avatar endpoint for that project's own speaker row.
pub async fn store_avatar(
    storage: Section<Storage>,
    Params(params): Params<SpeakerParam>,
    Valid(input): Valid<UploadAvatar>,
) -> laravel::Result<Json<Value>> {
    let speaker_id = params.speaker;
    let directory = avatars_dir(&storage.app_root);
    fs::create_dir_all(&directory)?;
    clear_existing(&directory, speaker_id)?;
    let extension = input.avatar.extension().unwrap_or("png");
    let avatar_path = format!("{directory}/{speaker_id}.{extension}");
    copy_when_unlocked(input.avatar.path(), Path::new(&avatar_path))?;
    speaker_library::set_avatar_path(speaker_id, Some(avatar_path.clone()))
        .await?
        .then_some(())
        .or_abort(404)?;
    Ok(Json(json!({ "avatarPath": avatar_path })))
}

/// Serve a library speaker's uploaded avatar image, whatever extension it was stored with.
pub async fn show_avatar(storage: Section<Storage>, Params(params): Params<SpeakerParam>) -> laravel::Result<File> {
    let path = find_existing(&avatars_dir(&storage.app_root), params.speaker).or_abort(404)?;
    Ok(File::new(path))
}

fn body(speaker: &LibrarySpeaker) -> Value {
    json!({
        "id": speaker.id,
        "name": speaker.name,
        "color": speaker.color,
        "hasAvatar": speaker.avatar_path.is_some(),
    })
}

fn avatars_dir(app_root: &str) -> String {
    format!("{app_root}/speaker-library/avatars")
}

/// A re-upload may change extension (png <-> webp): drop any stale file for this speaker first.
fn clear_existing(directory: &str, speaker_id: u64) -> std::io::Result<()> {
    if let Some(path) = find_existing(directory, speaker_id) {
        remove_when_unlocked(&path)?;
    }
    Ok(())
}

/// Windows can briefly hold a just-written file open (antivirus or search indexing scanning
/// the new upload); see `project_avatars::copy_when_unlocked` for the same race on a
/// per-project avatar upload. Retry past the transient lock/sharing-violation codes (5, 32, 33).
fn copy_when_unlocked(source: &Path, destination: &Path) -> std::io::Result<()> {
    retry_past_transient_lock(|| fs::copy(source, destination).map(|_| ()))
}

fn remove_when_unlocked(path: &Path) -> std::io::Result<()> {
    retry_past_transient_lock(|| fs::remove_file(path))
}

fn retry_past_transient_lock(mut attempt: impl FnMut() -> std::io::Result<()>) -> std::io::Result<()> {
    let mut last_error = None;
    for _ in 0..20 {
        match attempt() {
            Ok(()) => return Ok(()),
            Err(error) if matches!(error.raw_os_error(), Some(5) | Some(32) | Some(33)) => {
                last_error = Some(error);
            }
            Err(error) => return Err(error),
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    Err(last_error.unwrap())
}

fn find_existing(directory: &str, speaker_id: u64) -> Option<PathBuf> {
    let prefix = format!("{speaker_id}.");
    fs::read_dir(Path::new(directory))
        .ok()?
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .find(|path| {
            path.file_name()
                .and_then(|name| name.to_str())
                .is_some_and(|name| name.starts_with(&prefix))
        })
}
