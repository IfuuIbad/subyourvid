use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

use laravel::config::Section;
use laravel::http::File;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::Storage;
use crate::models::Project;
use crate::support::subtitle::frame::Fps;

/// Timeline video-lane strip: frame count is capped regardless of video length, so
/// ffmpeg decode time and on-disk size stay bounded for long videos.
const MAX_FRAMES: u32 = 120;
const THUMB_HEIGHT: u32 = 90;

#[derive(serde::Deserialize)]
pub struct FrameParam {
    index: u32,
}

/// Frame count + spacing for the lane strip; (re)generates the cached JPEGs when
/// missing or older than the source video.
pub async fn index(storage: Section<Storage>, project: Project) -> laravel::Result<Json<Value>> {
    let fps = Fps::new(project.fps_num as u32, project.fps_den as u32).or_abort(500)?;
    let duration_seconds = fps.to_seconds(project.duration_frames.max(1)).max(0.1);
    let count = frame_count(duration_seconds);
    let interval_seconds = duration_seconds / count as f64;

    let dir = filmstrip_dir(&storage.app_root, project.id);
    if is_stale(&dir, Path::new(&project.video_path)) {
        generate(Path::new(&project.video_path), &dir, count, interval_seconds)?;
    }

    Ok(Json(json!({ "count": count, "intervalSeconds": interval_seconds })))
}

/// Serves one cached frame; 404 until `index` has generated the strip.
pub async fn show(
    storage: Section<Storage>,
    project: Project,
    Params(params): Params<FrameParam>,
) -> laravel::Result<File> {
    let path = filmstrip_dir(&storage.app_root, project.id).join(format!("{:03}.jpg", params.index));
    let path = path.is_file().then_some(path).or_abort(404)?;
    Ok(File::new(path))
}

fn frame_count(duration_seconds: f64) -> u32 {
    duration_seconds.ceil().clamp(1.0, MAX_FRAMES as f64) as u32
}

fn filmstrip_dir(app_root: &str, project_id: u64) -> PathBuf {
    Path::new(app_root)
        .join("videos")
        .join(project_id.to_string())
        .join("filmstrip")
}

/// Stale when missing or generated from an older copy of the source video (re-upload
/// case); a stamp file is used instead of the directory's own mtime because NTFS
/// doesn't reliably bump a folder's modified time when files are added inside it.
fn is_stale(dir: &Path, video_path: &Path) -> bool {
    let Some(video_secs) = modified_secs(video_path) else {
        return true;
    };
    let cached = fs::read_to_string(dir.join("source.stamp"))
        .ok()
        .and_then(|text| text.trim().parse::<u64>().ok());
    cached != Some(video_secs)
}

fn modified_secs(path: &Path) -> Option<u64> {
    let modified = fs::metadata(path).and_then(|meta| meta.modified()).ok()?;
    modified.duration_since(std::time::UNIX_EPOCH).ok().map(|d| d.as_secs())
}

fn generate(video_path: &Path, dir: &Path, count: u32, interval_seconds: f64) -> std::io::Result<()> {
    let _ = fs::remove_dir_all(dir);
    fs::create_dir_all(dir)?;
    let status = Command::new("ffmpeg")
        .args(["-y", "-hide_banner", "-loglevel", "error"])
        .arg("-i")
        .arg(video_path)
        .args(["-vf", &format!("fps=1/{interval_seconds},scale=-2:{THUMB_HEIGHT}")])
        .args(["-frames:v", &count.to_string()])
        .args(["-q:v", "4"])
        .arg(dir.join("%03d.jpg"))
        .status()?;
    if !status.success() {
        let _ = fs::remove_dir_all(dir);
        return Ok(());
    }
    if let Some(video_secs) = modified_secs(video_path) {
        fs::write(dir.join("source.stamp"), video_secs.to_string())?;
    }
    Ok(())
}
