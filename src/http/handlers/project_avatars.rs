use std::fs;
use std::path::{Path, PathBuf};
use std::time::Duration;

use laravel::http::{File, UploadedFile};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::Project;

#[laravel::input]
#[validate(anyone)]
pub struct UploadAvatar {
    #[validate(required, mimes("image/png", "image/webp"), max_kilobytes(4096))]
    avatar: UploadedFile,
}

#[derive(serde::Deserialize)]
pub struct SpeakerParam {
    speaker_id: u64,
}

/// Store a speaker's avatar image on disk. The client folds the returned
/// `avatarPath` into its own copy of the speaker and persists it through the
/// normal subtitle-document autosave (same round-trip a color/theme edit
/// takes), so this handler never touches the document itself.
pub async fn store(
    project: Project,
    Params(params): Params<SpeakerParam>,
    Valid(input): Valid<UploadAvatar>,
) -> laravel::Result<Json<Value>> {
    let speaker_id = params.speaker_id;
    let extension = input.avatar.extension().unwrap_or("png");
    let directory = avatars_dir(project.id);
    fs::create_dir_all(&directory)?;
    clear_existing(&directory, speaker_id)?;
    let avatar_path = format!("{directory}/{speaker_id}.{extension}");
    copy_when_unlocked(input.avatar.path(), Path::new(&avatar_path))?;

    Ok(Json(json!({ "avatarPath": avatar_path })))
}

/// Serve a speaker's uploaded avatar image, whatever extension it was stored with.
pub async fn show(project: Project, Params(params): Params<SpeakerParam>) -> laravel::Result<File> {
    let path = find_existing(&avatars_dir(project.id), params.speaker_id).or_abort(404)?;
    Ok(File::new(path))
}

/// Remove a speaker's avatar file; the client clears `avatarPath` itself and
/// the next autosave persists the fallback to a name tag.
pub async fn destroy(project: Project, Params(params): Params<SpeakerParam>) -> laravel::Result<Json<Value>> {
    if let Some(path) = find_existing(&avatars_dir(project.id), params.speaker_id) {
        remove_when_unlocked(&path)?;
    }
    Ok(Json(json!({ "removed": true })))
}

pub(crate) fn avatars_dir(project_id: u64) -> String {
    format!("storage/app/projects/{project_id}/avatars")
}

/// A re-upload may change extension (png <-> webp): drop any stale file for this speaker first.
fn clear_existing(directory: &str, speaker_id: u64) -> std::io::Result<()> {
    if let Some(path) = find_existing(directory, speaker_id) {
        remove_when_unlocked(&path)?;
    }
    Ok(())
}

/// Windows can briefly hold a just-written file open (antivirus or search indexing scanning the
/// new upload); see `projects::copy_when_unlocked`/`wait_until_readable` for the same race on the
/// video upload path. Retry past the transient lock/sharing-violation codes (5, 32, 33).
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
