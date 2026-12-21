# API reference

All endpoints below are the routes defined in `src/routes/api.rs` and handled in
`src/http/handlers/`. Request/response examples are taken from the handlers and
their feature tests in `tests/` — they are real payloads, not illustrative ones.

Conventions:

- JSON bodies and responses use **camelCase** fields; enum values are
  **snake_case** (`mp4_shorts`, `queued`, …) except `alignment`
  (`BottomCenter`, …).
- Validation failures return **422** with Laravel-style error bags, e.g.
  `{"message": "…", "errors": {"document": ["…"]}}`.
- Unknown project/job ids return **404**.
- Editing endpoints are **last-write-wins**: a PUT replaces the whole document
  or cut list.

## Web pages (Inertia)

| Method | Path | Handler | Notes |
| --- | --- | --- | --- |
| GET | `/` | `welcome::show` | landing page |
| GET | `/dashboard` | `dashboard::show` | project list |
| GET | `/editor` | `editor::show` | editor page; project selected client-side via `?project=<id>` |
| GET | `/up` | — | health check |

## Projects

| Method | Path | Handler |
| --- | --- | --- |
| POST | `/api/projects` | `projects::store` |
| GET | `/api/projects` | `projects::index` |
| GET | `/api/projects/{project}` | `projects::show` |
| GET | `/api/projects/{project}/video` | `project_videos::show` |

### POST /api/projects — upload + probe

Multipart form: `video` (mp4, upload limit 2048 MB, 10-minute request timeout),
`name` (optional, ≤ 255 chars, defaults to the file stem). The server probes the
file with ffprobe and rejects unreadable files / files without a video stream /
unknown frame rate or duration with 422.

```sh
curl -F video=@clip.mp4 -F name="My Clip" http://127.0.0.1:8000/api/projects
```

`201 Created`:

```json
{
  "id": 1,
  "name": "My Clip",
  "fps": { "numerator": 30000, "denominator": 1001 },
  "width": 320,
  "height": 240,
  "durationFrames": 30
}
```

### GET /api/projects — list (newest first)

```json
{
  "projects": [
    {
      "id": 1,
      "name": "My Clip",
      "fps": { "numerator": 30, "denominator": 1 },
      "width": 1920,
      "height": 1080,
      "durationFrames": 300,
      "videoUrl": "/api/projects/1/video",
      "createdAt": "2026-12-09T06:22:24.500854Z"
    }
  ]
}
```

### GET /api/projects/{project} — show

Same object as one entry of the list (no `projects` wrapper). `createdAt` is an
RFC 3339 UTC timestamp.

### GET /api/projects/{project}/video — source video

Streams `storage/app/videos/{id}/source.mp4` inline; answers HTTP range
requests so the player can seek.

## Subtitle document

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/projects/{project}/subtitle` | `project_subtitles::show` |
| PUT | `/api/projects/{project}/subtitle` | `project_subtitles::update` |

The document schema is documented in
[architecture.md](architecture.md#json-document-schema-subtitlejson).

### GET /api/projects/{project}/subtitle

Returns the whole document and a `documentVersion` response header. If no
document exists yet, an empty one is created and returned:

```json
{
  "version": 1,
  "fps": { "numerator": 30, "denominator": 1 },
  "cues": []
}
```

### PUT /api/projects/{project}/subtitle

Replaces the whole document (last-write-wins). Response echoes the stored
document with the `documentVersion` header.

```json
{
  "version": 1,
  "fps": { "numerator": 30, "denominator": 1 },
  "cues": [
    { "id": 1, "startFrame": 0, "endFrame": 30, "text": "hello" },
    { "id": 2, "startFrame": 30, "endFrame": 90, "text": "world" }
  ]
}
```

Invalid documents are rejected with `422` and the domain error message under
`errors.document` (e.g. `"cues not sorted by (startFrame, id) at index 0"`,
`"invalid fps: 30/0 must both be non-zero"`). Cue timings are in **output
time** (see [architecture.md](architecture.md#edl-model-and-output-time-subtitle-semantics)).

## Timeline (EDL)

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/projects/{project}/timeline` | `project_timelines::show` |
| PUT | `/api/projects/{project}/timeline` | `project_timelines::update` |

### GET /api/projects/{project}/timeline

Returns the cut list; if none exists yet, the full source as one segment is
created and returned.

```json
{ "segments": [ { "id": 1, "sourceIn": 0, "sourceOut": 300 } ], "totalFrames": 300 }
```

### PUT /api/projects/{project}/timeline

Replaces the whole segment list (last-write-wins). Request body:
`{"segments": [{ "id": 1, "sourceIn": 0, "sourceOut": 300 }]}`. Response is the
same shape as GET.

Rejected with `422` (`errors.segments`) when: a segment is empty/inverted
(`sourceOut` must be `> sourceIn`), the list is empty, or a `sourceOut` exceeds
the project's `durationFrames`.

## Model management (Model AI dashboard page)

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/models` | `models::index` |
| DELETE | `/api/models/{model}` | `models::destroy` |
| PUT | `/api/models/{model}/default` | `model_defaults::update` |
| POST | `/api/models/{model}/download` | `model_downloads::store` |
| PUT | `/api/models/{model}/download` | `model_downloads::update` |
| DELETE | `/api/models/{model}/download` | `model_downloads::destroy` |

`{model}` is one of `tiny` / `base` / `small` / `medium` / `large-v3`; any other
value 404s before touching the filesystem.

### GET /api/models

```json
{
  "models": [
    { "name": "small", "installed": true, "downloading": false, "progress": null, "sizeBytes": 487014328, "default": false },
    { "name": "large-v3", "installed": false, "downloading": false, "progress": null, "sizeBytes": null, "default": true }
  ],
  "device": { "backend": "cpu", "name": "..." },
  "diskUsageBytes": 487014328
}
```

`diskUsageBytes` is the total size of every installed model plus the shared
VAD model. `default` is the model the transcribe picker preselects — `large-v3`
until the user sets another installed model as default.

### POST /api/models/{model}/download — install

Queues a `ModelDownload` job. `202 Accepted` with `{"jobId": "…", "model": "small"}`,
or `{"model": "small", "installed": true}` / `{..., "downloading": true}` if it's
already installed or already in flight (idempotent re-post).

### PUT /api/models/{model}/download — repair / re-download

ggml model files published at huggingface.co/ggerganov/whisper.cpp aren't
versioned beyond their filename, so there's no "newer version" to detect.
This drops the current file and re-downloads it — the honest ceiling of
"update" for a whisper.cpp model. Same response shape as install.

### DELETE /api/models/{model}/download — cancel an in-flight download

Drops the partial file. `{"model": "small", "state": "cancelled"}`.

### DELETE /api/models/{model} — uninstall

Deletes the installed model file. `{"model": "small", "installed": false}`
(also returned, as a no-op, when it wasn't installed). Rejected with `422`
when: the model is currently downloading (cancel it first), or it's the
default model and no other installed model exists to fall back to — otherwise
the default silently falls back to another installed model first.

### PUT /api/models/{model}/default

Sets the model the transcribe picker preselects. `422` if the model isn't
installed yet. `{"model": "small", "default": true}`.

## Transcription (whisper.cpp)

| Method | Path | Handler |
| --- | --- | --- |
| POST | `/api/projects/{project}/transcribe` | `project_transcriptions::store` |
| GET | `/api/projects/{project}/transcribe` | `project_transcriptions::show` |

### POST /api/projects/{project}/transcribe

Body: `{"model": "small"}` — optional; one of `tiny` / `base` / `small` /
`medium` / `large-v3`, defaulting to the project's saved model. Unknown model
names are rejected with `422` (`errors.model`). Queues a `Transcribe` job and
persists the initial status.

`202 Accepted`:

```json
{ "jobId": "…", "model": "small" }
```

### GET /api/projects/{project}/transcribe

Current status of the last run:

```json
{ "state": "running", "progress": 40, "model": "small" }
```

- `state`: `queued` | `running` | `done` | `error`
- `progress`: 0–100
- `error`: present only on `error` (e.g. a missing whisper model)

Returns `404` when no transcription has ever been started for the project.

## Export — subtitle files (synchronous)

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/projects/{project}/export` | `project_exports::show` |

Query: `format=srt` | `format=vtt` | `format=ass` (required, snake_case).
Renders the **current** subtitle document and returns it as a file download
(`subtitle.srt` / `subtitle.vtt` / `subtitle.ass`). The ASS layout is picked
from the project's orientation (portrait → Shorts 1080×1920, landscape →
1920×1080).

```sh
curl -OJ "http://127.0.0.1:8000/api/projects/1/export?format=srt"
```

## Export folder setting

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/api/export-settings` | `export_settings::show` |
| PUT | `/api/export-settings` | `export_settings::update` |

App-wide (not per-project), persisted in `storage/app/settings.json`.

### GET /api/export-settings

```json
{ "path": "C:\\Users\\me\\Videos\\SubYourVid", "isDefault": true, "defaultPath": "C:\\Users\\me\\Videos\\SubYourVid" }
```

`path` is the folder currently in effect; `defaultPath` is always
`<user>/Videos/SubYourVid` regardless of the current setting.

### PUT /api/export-settings

Body: `{"path": "D:\\Clips"}` — must be an absolute, writable path, or the
request is rejected with `422` (`errors.path`) and the previous setting is
kept. An empty `path` resets to the default. Response is the same shape as
GET.

## Export — video burn-in (queued jobs)

| Method | Path | Handler |
| --- | --- | --- |
| POST | `/api/projects/{project}/export-jobs` | `project_export_jobs::store` |
| GET | `/api/projects/{project}/export-jobs` | `project_export_jobs::index` |
| GET | `/api/projects/{project}/export-jobs/{export_job}` | `project_export_jobs::show` |
| GET | `/api/projects/{project}/export-jobs/{export_job}/download` | `project_export_jobs::download` |
| POST | `/api/projects/{project}/export-jobs/{export_job}/open-folder` | `project_export_job_folders::store` |

### POST /api/projects/{project}/export-jobs

Body: `{"kinds": ["mp4_shorts", "mp4_landscape"]}` — one or both video layouts
(duplicates are collapsed). Non-video kinds (e.g. `"srt"`) or an empty list are
rejected with `422` (`errors.kinds`). One `ExportVideo` job is queued per kind.

`202 Accepted`:

```json
{
  "jobs": [
    {
      "id": 1,
      "kind": "mp4_landscape",
      "status": "queued",
      "progress": 0,
      "outputUrl": "/api/projects/1/export-jobs/1/download",
      "error": null
    }
  ]
}
```

### Job object

Returned by POST / index / show:

| Field | Type | Values |
| --- | --- | --- |
| `id` | u64 | |
| `kind` | enum | `srt`, `vtt`, `ass`, `mp4_shorts`, `mp4_landscape` |
| `status` | enum | `queued`, `running`, `done`, `failed` |
| `progress` | i32 | 0–100 |
| `outputUrl` | string | download path (404 until `status` is `done`) |
| `error` | string \| null | set when `failed` |

### GET /api/projects/{project}/export-jobs — history

```json
{ "jobs": [ { "id": 2, "kind": "mp4_landscape", "status": "queued", "progress": 0 }, … ] }
```

Newest first.

### GET /api/projects/{project}/export-jobs/{export_job} — poll

Single job object; poll `progress` until `done` or `failed`.

### GET /api/projects/{project}/export-jobs/{export_job}/download

Serves the burned mp4 as a download. `404` while the job is still
queued/running or when it failed, when the job id belongs to a different
project, or when the stored output no longer resolves inside the
currently configured export folder.

### POST /api/projects/{project}/export-jobs/{export_job}/open-folder

Opens the OS file manager with the finished export selected — the primary
way to get to a video, since it already landed in the user's chosen folder.
`404` under the same conditions as `download`.

```json
{ "opened": true, "path": "C:\\Users\\me\\Videos\\SubYourVid\\1-landscape.mp4" }
```

`opened` is `true` only on Windows (`explorer.exe /select,<path>`); other
platforms return `false` and the client shows `path` as text instead.

## Misc

| Method | Path | Response |
| --- | --- | --- |
| GET | `/api/version` | `{"laravel": "<framework version>"}` |
