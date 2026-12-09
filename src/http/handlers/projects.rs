use std::fs;
use std::path::Path;
use std::process::Command;

use laravel::http::{Created, UploadedFile};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::models::Project;
use crate::support::subtitle::frame::Fps;

#[laravel::input]
#[validate(anyone)]
pub struct StoreProject {
    #[validate(required, mimes("mp4"))]
    video: UploadedFile,
    #[validate(max_length(255))]
    name: Option<String>,
}

pub async fn store(Valid(input): Valid<StoreProject>) -> laravel::Result<Created<Value>> {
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

    let video_path = format!("storage/app/videos/{}/source.mp4", project.id);
    let destination = Path::new(&video_path);
    fs::create_dir_all(destination.parent().unwrap())?;
    fs::copy(input.video.path(), destination)?;
    update!(project { video_path }).await?;

    Ok(Created(json!({
        "id": project.id,
        "name": project.name,
        "fps": probe.fps,
        "width": project.width,
        "height": project.height,
        "durationFrames": project.duration_frames,
    })))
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
