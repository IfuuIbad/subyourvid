use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

use laravel::config::Section;
use laravel::prelude::*;
use serde::Serialize;
use serde_json::Value;

use crate::config::services::Storage;
use crate::models::Project;
use crate::support::subtitle::frame::Fps;

/// Timeline audio-lane waveform: peak count is capped and samples are bucketed while
/// streaming ffmpeg's stdout, so memory stays bounded for long videos regardless of
/// duration. The client decimates further per pixel column at render time.
const MAX_PEAKS: usize = 4000;
const SAMPLE_RATE: u32 = 8000;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Peaks {
    sample_rate: u32,
    duration_seconds: f64,
    min: Vec<f32>,
    max: Vec<f32>,
}

/// Decoded peaks for the whole track; generated once per source video and cached.
pub async fn show(storage: Section<Storage>, project: Project) -> laravel::Result<Json<Value>> {
    let video_path = Path::new(&project.video_path);
    let cache_path = waveform_path(&storage.app_root, project.id);
    if is_stale(&cache_path, video_path) {
        let fps = Fps::new(project.fps_num as u32, project.fps_den as u32).or_abort(500)?;
        let duration_seconds = fps.to_seconds(project.duration_frames.max(1)).max(0.1);
        let peaks = decode_peaks(video_path, duration_seconds)?;
        if let Some(parent) = cache_path.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::write(&cache_path, serde_json::to_vec(&peaks)?)?;
    }
    let bytes = fs::read(&cache_path)?;
    Ok(Json(serde_json::from_slice(&bytes)?))
}

fn waveform_path(app_root: &str, project_id: u64) -> PathBuf {
    Path::new(app_root)
        .join("videos")
        .join(project_id.to_string())
        .join("waveform.json")
}

fn is_stale(cache_path: &Path, video_path: &Path) -> bool {
    let cache_modified = fs::metadata(cache_path).and_then(|meta| meta.modified()).ok();
    let video_modified = fs::metadata(video_path).and_then(|meta| meta.modified()).ok();
    match (cache_modified, video_modified) {
        (Some(cache_time), Some(video_time)) => cache_time < video_time,
        _ => true,
    }
}

/// Streams ffmpeg's raw PCM stdout and buckets it into peaks on the fly — never
/// buffers the whole decoded track, so a multi-hour video stays cheap.
fn decode_peaks(video_path: &Path, duration_seconds: f64) -> std::io::Result<Peaks> {
    let mut child = Command::new("ffmpeg")
        .args(["-hide_banner", "-loglevel", "error"])
        .arg("-i")
        .arg(video_path)
        .args(["-vn", "-ac", "1", "-ar", &SAMPLE_RATE.to_string(), "-f", "s16le", "-"])
        .stdout(Stdio::piped())
        .spawn()?;
    let mut stdout = child.stdout.take().expect("ffmpeg stdout is piped");

    let expected_samples = (duration_seconds * SAMPLE_RATE as f64).max(1.0) as usize;
    let bucket_count = expected_samples.clamp(1, MAX_PEAKS);
    let samples_per_bucket = expected_samples.div_ceil(bucket_count).max(1);

    let mut min = Vec::with_capacity(bucket_count);
    let mut max = Vec::with_capacity(bucket_count);
    let mut bucket_min = i16::MAX;
    let mut bucket_max = i16::MIN;
    let mut in_bucket = 0usize;
    let mut pending = Vec::new();
    let mut chunk = [0u8; 8192];

    loop {
        let read = stdout.read(&mut chunk)?;
        if read == 0 {
            break;
        }
        pending.extend_from_slice(&chunk[..read]);
        let usable = pending.len() - (pending.len() % 2);
        for sample_bytes in pending[..usable].as_chunks::<2>().0 {
            let sample = i16::from_le_bytes(*sample_bytes);
            bucket_min = bucket_min.min(sample);
            bucket_max = bucket_max.max(sample);
            in_bucket += 1;
            if in_bucket >= samples_per_bucket && min.len() + 1 < bucket_count {
                min.push(bucket_min as f32 / i16::MAX as f32);
                max.push(bucket_max as f32 / i16::MAX as f32);
                bucket_min = i16::MAX;
                bucket_max = i16::MIN;
                in_bucket = 0;
            }
        }
        pending.drain(..usable);
    }
    if in_bucket > 0 || min.is_empty() {
        let (lo, hi) = if bucket_min <= bucket_max {
            (bucket_min, bucket_max)
        } else {
            (0, 0)
        };
        min.push(lo as f32 / i16::MAX as f32);
        max.push(hi as f32 / i16::MAX as f32);
    }
    let _ = child.wait();
    Ok(Peaks {
        sample_rate: SAMPLE_RATE,
        duration_seconds,
        min,
        max,
    })
}
