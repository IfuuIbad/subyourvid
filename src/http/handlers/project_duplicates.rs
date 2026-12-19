use std::fs;
use std::path::Path;
use std::time::Duration;

use laravel::config::Section;
use laravel::http::Created;
use laravel::model::{create, update};
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::config::services::Storage;
use crate::http::handlers::{project_avatars, project_subtitles, project_timelines};
use crate::models::Project;

/// Branch a project into an independent copy: same video, thumbnail, subtitle document
/// (cues, speakers, avatars) and timeline, but its own id and no export history or
/// in-flight transcription/diarization run -- so a user can fork a cut (e.g. a Shorts
/// edit off a long-form interview) without re-uploading or re-transcribing the source.
pub async fn store(project: Project, storage: Section<Storage>) -> laravel::Result<Created<Value>> {
    if !Path::new(&project.video_path).exists() {
        invalid!("video" => "this project's source video has been freed and can no longer be duplicated");
    }

    let mut copy = create!(Project {
        name: format!("{} copy", project.name),
        video_path: String::new(),
        fps_num: project.fps_num,
        fps_den: project.fps_den,
        width: project.width,
        height: project.height,
        duration_frames: project.duration_frames,
        whisper_model: project.whisper_model,
        whisper_language: project.whisper_language,
        vad_enabled: project.vad_enabled,
        vad_threshold: project.vad_threshold,
        no_speech_threshold: project.no_speech_threshold,
        denoise: project.denoise,
        whisper_device: project.whisper_device,
    })
    .await?;

    let video_dir = format!("{}/videos/{}", storage.app_root, copy.id);
    fs::create_dir_all(&video_dir)?;
    let video_path = format!("{video_dir}/source.mp4");
    copy_file(Path::new(&project.video_path), Path::new(&video_path))?;

    let thumbnail_path = match &project.thumbnail_path {
        Some(source) if Path::new(source).exists() => {
            let destination = format!("{video_dir}/thumbnail.jpg");
            copy_file(Path::new(source), Path::new(&destination))?;
            Some(destination)
        }
        _ => None,
    };

    update!(copy {
        video_path,
        thumbnail_path,
    })
    .await?;

    // `subtitle_doc_path` is only a "has this project been transcribed" flag (set by the
    // transcribe job, not by every subtitle edit -- see `projects::matches_search`), not a
    // literal file marker, so the copy's flag mirrors the source's rather than being derived
    // from whether a document happens to exist on disk. The document itself is always copied:
    // `load_document` falls back to an empty default when there is none, same as a fresh draft.
    let mut document = project_subtitles::load_document(&project).await?;
    for speaker in document.speakers.iter_mut().flatten() {
        speaker.avatar_path = copy_avatar(speaker.avatar_path.as_deref(), copy.id, speaker.id);
    }
    project_subtitles::save_document(copy.id, &document).await?;
    if project.subtitle_doc_path.is_some() {
        update!(copy {
            subtitle_doc_path: Some(project_subtitles::subtitle_path(copy.id)),
        })
        .await?;
    }

    let timeline = project_timelines::load_timeline(&project).await?;
    project_timelines::save_timeline(copy.id, &timeline).await?;

    Ok(Created(json!({ "id": copy.id, "name": copy.name })))
}

/// Copies a speaker's avatar file into the new project's own avatar folder; a missing
/// source file or copy failure just drops the avatar rather than failing the duplicate.
fn copy_avatar(source: Option<&str>, new_project_id: u64, speaker_id: u64) -> Option<String> {
    let source = source?;
    let extension = Path::new(source).extension()?.to_str()?;
    let directory = project_avatars::avatars_dir(new_project_id);
    fs::create_dir_all(&directory).ok()?;
    let destination = format!("{directory}/{speaker_id}.{extension}");
    copy_file(Path::new(source), Path::new(&destination)).ok()?;
    Some(destination)
}

fn copy_file(source: &Path, destination: &Path) -> std::io::Result<()> {
    retry_past_transient_lock(|| fs::copy(source, destination).map(|_| ()))
}

/// Windows can briefly hold a source file open (antivirus or search indexing); see
/// `projects::copy_when_unlocked` for the same race on upload.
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
