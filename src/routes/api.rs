use laravel::http::middleware::{LimitUploads, Timeout};
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::{
    export_jobs, export_settings, model_defaults, model_downloads, models, project_avatars, project_diarizations,
    project_duplicates, project_export_job_folders, project_export_jobs, project_exports, project_filmstrip,
    project_subtitles, project_thumbnails, project_timelines, project_transcriptions, project_videos, project_waveform,
    projects, speaker_library, storage,
};
pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.get("/export-settings", export_settings::show);
    route.put("/export-settings", export_settings::update);
    route.get("/models", models::index);
    route.delete("/models/{model}", models::destroy);
    route.put("/models/{model}/default", model_defaults::update);
    route.post("/models/{model}/download", model_downloads::store);
    route.put("/models/{model}/download", model_downloads::update);
    route.delete("/models/{model}/download", model_downloads::destroy);
    route
        .post("/projects", projects::store)
        .middleware((LimitUploads::megabytes(2048), Timeout::after(10.minutes())));
    route.get("/projects", projects::index);
    route.get("/projects/{project}", projects::show);
    route.delete("/projects/{project}", projects::destroy);
    route.post("/projects/{project}/duplicate", project_duplicates::store);
    route.get("/projects/{project}/video", project_videos::show);
    route.delete("/projects/{project}/video", project_videos::destroy);
    route.get("/storage/usage", storage::usage);
    route.get("/export-jobs", export_jobs::index);
    route.get("/projects/{project}/thumbnail", project_thumbnails::show);
    route.get("/projects/{project}/filmstrip", project_filmstrip::index);
    route.get("/projects/{project}/filmstrip/{index}", project_filmstrip::show);
    route.get("/projects/{project}/waveform", project_waveform::show);
    route.get("/projects/{project}/timeline", project_timelines::show);
    route.put("/projects/{project}/timeline", project_timelines::update);
    route.get("/projects/{project}/subtitle", project_subtitles::show);
    route.put("/projects/{project}/subtitle", project_subtitles::update);
    route
        .post(
            "/projects/{project}/speakers/{speaker_id}/avatar",
            project_avatars::store,
        )
        .middleware(LimitUploads::megabytes(8));
    route.get(
        "/projects/{project}/speakers/{speaker_id}/avatar",
        project_avatars::show,
    );
    route.delete(
        "/projects/{project}/speakers/{speaker_id}/avatar",
        project_avatars::destroy,
    );
    route.get("/projects/{project}/export", project_exports::show);
    route.post("/projects/{project}/export-jobs", project_export_jobs::store);
    route.get("/projects/{project}/export-jobs", project_export_jobs::index);
    route.get(
        "/projects/{project}/export-jobs/{export_job}",
        project_export_jobs::show,
    );
    route.get(
        "/projects/{project}/export-jobs/{export_job}/download",
        project_export_jobs::download,
    );
    route.post(
        "/projects/{project}/export-jobs/{export_job}/open-folder",
        project_export_job_folders::store,
    );
    route.post("/projects/{project}/transcribe", project_transcriptions::store);
    route.get("/projects/{project}/transcribe", project_transcriptions::show);
    route.post("/projects/{project}/diarize", project_diarizations::store);
    route.get("/projects/{project}/diarize", project_diarizations::show);
    route.delete("/projects/{project}/diarize", project_diarizations::destroy);
    route.get("/speaker-library", speaker_library::index);
    route.post("/speaker-library", speaker_library::store);
    route.put("/speaker-library/{speaker}", speaker_library::update);
    route.delete("/speaker-library/{speaker}", speaker_library::destroy);
    route
        .post("/speaker-library/{speaker}/avatar", speaker_library::store_avatar)
        .middleware(LimitUploads::megabytes(8));
    route.get("/speaker-library/{speaker}/avatar", speaker_library::show_avatar);
}
