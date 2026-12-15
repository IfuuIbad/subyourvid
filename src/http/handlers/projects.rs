use std::fs;
use std::path::Path;
use std::process::Command;
use std::time::Duration;

use laravel::config::Section;
use laravel::http::{Created, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::config::services::Storage;
use crate::http::handlers::project_subtitles;
use crate::models::{ExportJob, ExportStatus, Project};
use crate::support::subtitle::frame::Fps;
use crate::support::transcription::{self, TranscriptionState};

#[laravel::input]
#[validate(anyone)]
pub struct StoreProject {
    #[validate(required, mimes("mp4"))]
    video: UploadedFile,
    #[validate(max_length(255))]
    name: Option<String>,
}

pub async fn store(storage: Section<Storage>, Valid(input): Valid<StoreProject>) -> laravel::Result<Created<Value>> {
    let probe = probe_video(input.video.path())?;
    let name = input.name.unwrap_or_else(|| {
        Path::new(&input.video.client_name())
            .file_stem()
            .map(|stem| stem.to_string_lossy().into_owned())
            .unwrap_or_else(|| "Untitled".to_string())
    });
    let mut project = create!(Project {
        name,
        video_path: String::new(),
        fps_num: probe.fps.numerator as i32,
        fps_den: probe.fps.denominator as i32,
        width: probe.width,
        height: probe.height,
        duration_frames: probe.duration_frames,
    })
    .await?;

    let video_path = format!("{}/videos/{}/source.mp4", storage.app_root, project.id);
    let destination = Path::new(&video_path);
    fs::create_dir_all(destination.parent().unwrap())?;
    copy_when_unlocked(input.video.path(), destination)?;
    wait_until_readable(destination)?;

    let seek_seconds = 1.0_f64.min(probe.fps.to_seconds(probe.duration_frames) / 2.0).max(0.0);
    let thumbnail_path = grab_thumbnail(destination, &storage.app_root, project.id, seek_seconds);
    update!(project {
        video_path,
        thumbnail_path
    })
    .await?;

    Ok(Created(json!({
        "id": project.id,
        "name": project.name,
        "fps": probe.fps,
        "width": project.width,
        "height": project.height,
        "durationFrames": project.duration_frames,
    })))
}

#[laravel::query]
pub struct IndexQuery {
    pub q: Option<String>,
}

/// Project list for the dashboard, newest first. `q` matches the project name or, for a
/// project that has been transcribed, its cue text -- a draft with no subtitle document
/// yet never triggers `load_document`, which would otherwise create one as a side effect.
pub async fn index(Query(query): Query<IndexQuery>) -> laravel::Result<Json<Value>> {
    let projects = Project::query()
        .order_by(Project::created_at.desc())
        .order_by(Project::id.desc())
        .get()
        .await?;
    let needle = query
        .q
        .as_deref()
        .map(str::trim)
        .filter(|q| !q.is_empty())
        .map(str::to_lowercase);
    let mut bodies = Vec::with_capacity(projects.len());
    for project in &projects {
        if let Some(needle) = &needle
            && !matches_search(project, needle).await?
        {
            continue;
        }
        bodies.push(body(project, status(project).await?));
    }
    Ok(Json(json!({ "projects": bodies })))
}

async fn matches_search(project: &Project, needle: &str) -> laravel::Result<bool> {
    if project.name.to_lowercase().contains(needle) {
        return Ok(true);
    }
    if project.subtitle_doc_path.is_none() {
        return Ok(false);
    }
    let document = project_subtitles::load_document(project).await?;
    Ok(document.cues.iter().any(|cue| cue.text.to_lowercase().contains(needle)))
}

/// Probe fields and the video URL the editor player loads.
pub async fn show(project: Project) -> laravel::Result<Json<Value>> {
    let status = status(&project).await?;
    Ok(Json(body(&project, status)))
}

/// Where a project stands for the dashboard's status badge: queued/running
/// transcription wins over a past export, a finished export wins over a
/// finished-but-unexported transcript, and a failed transcription or export
/// both surface as "failed" so the user knows to retry.
async fn status(project: &Project) -> laravel::Result<&'static str> {
    if let Some(run) = transcription::load(project.id).await? {
        match run.state {
            TranscriptionState::Queued | TranscriptionState::Running => return Ok("transcribing"),
            TranscriptionState::Error => return Ok("failed"),
            TranscriptionState::Done => {}
        }
    }
    let latest_export = ExportJob::query()
        .filter(ExportJob::project_id.eq(project.id))
        .order_by(ExportJob::created_at.desc())
        .first()
        .await?;
    Ok(match latest_export {
        Some(job) if job.status == ExportStatus::Done => "exported",
        Some(job) if job.status == ExportStatus::Failed => "failed",
        _ if project.subtitle_doc_path.is_some() => "ready",
        _ => "draft",
    })
}

/// Delete the project: app-owned files on disk (source video, thumbnail,
/// subtitle doc, transcription/diarization status) plus the row itself, which
/// cascades to its export job rows. Already-exported files in the user's
/// configured export folder are left alone -- deleting a project must never
/// reach into a folder the user picked and remove files they exported there.
pub async fn destroy(project: Project, storage: Section<Storage>) -> laravel::Result<StatusCode> {
    let id = project.id;
    let root = &storage.app_root;
    for dir in [format!("{root}/videos/{id}"), format!("{root}/projects/{id}")] {
        remove_dir_when_unlocked(Path::new(&dir))?;
    }
    Project::query().filter(Project::id.eq(id)).delete().await?;
    Ok(StatusCode::NO_CONTENT)
}

/// Windows can briefly hold a project's video or thumbnail open (antivirus or search
/// indexing scanning it), the same race `copy_when_unlocked` guards on upload. Retry
/// past it instead of failing the delete; a directory that never existed (e.g. a
/// project that was never transcribed) is not an error.
fn remove_dir_when_unlocked(dir: &Path) -> std::io::Result<()> {
    let mut last_error = None;
    for _ in 0..20 {
        match fs::remove_dir_all(dir) {
            Ok(()) => return Ok(()),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
            Err(error) if matches!(error.raw_os_error(), Some(5) | Some(32) | Some(33)) => {
                last_error = Some(error);
            }
            Err(error) => return Err(error),
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    Err(last_error.unwrap())
}

fn body(project: &Project, status: &'static str) -> Value {
    json!({
        "id": project.id,
        "name": project.name,
        "fps": { "numerator": project.fps_num, "denominator": project.fps_den },
        "width": project.width,
        "height": project.height,
        "durationFrames": project.duration_frames,
        "videoUrl": format!("/api/projects/{}/video", project.id),
        "thumbnailUrl": project
            .thumbnail_path
            .as_ref()
            .map(|_| format!("/api/projects/{}/thumbnail", project.id)),
        "createdAt": project.created_at,
        "status": status,
    })
}

/// Best-effort first-frame grab for the dashboard card; a failure here must not fail the upload.
fn grab_thumbnail(video_path: &Path, app_root: &str, project_id: u64, seek_seconds: f64) -> Option<String> {
    let thumbnail_path = format!("{app_root}/videos/{project_id}/thumbnail.jpg");
    let status = Command::new("ffmpeg")
        .args(["-y", "-hide_banner", "-loglevel", "error"])
        .args(["-ss", &seek_seconds.to_string()])
        .arg("-i")
        .arg(video_path)
        .args(["-frames:v", "1"])
        .arg(&thumbnail_path)
        .status()
        .ok()?;
    if !status.success() {
        return None;
    }
    wait_until_readable(Path::new(&thumbnail_path)).ok()?;
    Some(thumbnail_path)
}

/// Windows can briefly hold a just-written file open (antivirus or search indexing scanning the
/// new video), so a GET for `/video` right after upload can race that lock. Retry opening it for
/// read, so the file is confirmed released before the upload response is sent.
fn wait_until_readable(path: &Path) -> std::io::Result<()> {
    let mut last_error = None;
    for _ in 0..20 {
        match fs::File::open(path) {
            Ok(_) => return Ok(()),
            Err(error) => last_error = Some(error),
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    Err(last_error.unwrap())
}

/// Windows can briefly hold a just-written file open without sharing (antivirus or search indexing
/// scanning the new upload), which fails the copy with `os error 32` and 500s the upload response.
/// Retry until the scanner releases the file; sharing/lock violations and access-denied are the
/// transient codes (32, 33, 5).
fn copy_when_unlocked(source: &Path, destination: &Path) -> std::io::Result<()> {
    let mut last_error = None;
    for _ in 0..20 {
        match fs::copy(source, destination) {
            Ok(_) => return Ok(()),
            Err(error) if matches!(error.raw_os_error(), Some(5) | Some(32) | Some(33)) => {
                last_error = Some(error);
            }
            Err(error) => return Err(error),
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    Err(last_error.unwrap())
}

struct VideoProbe {
    fps: Fps,
    width: i32,
    height: i32,
    duration_frames: i64,
}

fn probe_video(path: &Path) -> laravel::Result<VideoProbe> {
    let output = Command::new("ffprobe")
        .args(["-v", "quiet", "-print_format", "json", "-show_streams", "-show_format"])
        .arg(path)
        .output()?;
    if !output.status.success() {
        invalid!(video => "the uploaded file could not be read as a video");
    }
    let data: Value = serde_json::from_slice(&output.stdout)?;
    let Some(stream) = data["streams"]
        .as_array()
        .and_then(|streams| streams.iter().find(|stream| stream["codec_type"] == "video"))
    else {
        invalid!(video => "the uploaded file has no video stream");
    };
    let Some((numerator, denominator)) = stream["r_frame_rate"]
        .as_str()
        .and_then(|rate| rate.split_once('/'))
        .and_then(|(numerator, denominator)| Some((numerator.parse().ok()?, denominator.parse().ok()?)))
    else {
        invalid!(video => "could not determine the video's frame rate");
    };
    let Some(fps) = Fps::new(numerator, denominator) else {
        invalid!(video => "could not determine the video's frame rate");
    };
    let (Some(width), Some(height)) = (stream["width"].as_i64(), stream["height"].as_i64()) else {
        invalid!(video => "could not determine the video's dimensions");
    };
    let Some(duration) = stream["duration"]
        .as_str()
        .or_else(|| data["format"]["duration"].as_str())
        .and_then(|seconds| seconds.parse::<f64>().ok())
    else {
        invalid!(video => "could not determine the video's duration");
    };

    Ok(VideoProbe {
        fps,
        width: width as i32,
        height: height as i32,
        duration_frames: fps.to_frame(duration),
    })
}

#[cfg(all(test, windows))]
mod tests {
    use std::fs;
    use std::os::windows::fs::OpenOptionsExt;
    use std::time::Duration;

    use super::copy_when_unlocked;
    use super::wait_until_readable;

    /// Simulates a process (e.g. antivirus) holding an exclusive lock on a just-written file for a
    /// short time, the same race that produced the `os error 32` 500s on `/video`.
    #[test]
    fn retries_past_a_transient_exclusive_lock() {
        // Unique per process so a concurrent suite run can't collide on the path.
        let path = std::env::temp_dir().join(format!("syv_wait_until_readable_test_{}.tmp", std::process::id()));
        fs::write(&path, b"data").unwrap();

        let locked = fs::OpenOptions::new().read(true).share_mode(0).open(&path).unwrap();
        let holder = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(150));
            drop(locked);
        });

        assert!(
            wait_until_readable(&path).is_ok(),
            "should retry past the transient lock"
        );

        holder.join().unwrap();
        let _ = fs::remove_file(&path);
    }

    /// The flaky `serving_the_source_video` 500s came from `fs::copy` in `store` racing a scan of
    /// the just-written upload: an exclusive holder fails the copy with `os error 32` before the
    /// destination is even written.
    #[test]
    fn copies_past_a_transient_exclusive_lock_on_the_source() {
        let dir = std::env::temp_dir().join(format!("syv_copy_when_unlocked_test_{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let source = dir.join("source.bin");
        let destination = dir.join("destination.bin");
        fs::write(&source, b"data").unwrap();

        let locked = fs::OpenOptions::new().read(true).share_mode(0).open(&source).unwrap();
        let holder = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(150));
            drop(locked);
        });

        copy_when_unlocked(&source, &destination).expect("copy should retry past the transient lock on the source");
        assert_eq!(fs::read(&destination).unwrap(), b"data");

        holder.join().unwrap();
        let _ = fs::remove_file(&source);
        let _ = fs::remove_file(&destination);
    }
}
