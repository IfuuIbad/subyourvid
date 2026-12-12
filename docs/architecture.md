# Architecture

SubYourVid is a self-hosted subtitle studio: upload a video, transcribe it with
whisper.cpp, edit cues frame-accurately in the browser, then export subtitle
files or burn subtitles into a cut/trimmed video.

It is a [Laravel for Rust](https://laravel.com/rust/docs) app (Axum + Tokio) with
an Inertia v3 + React frontend. The server renders pages via Inertia; all editing
data moves over a small JSON API under `/api`.

## DDD-lite layering

Three layers, each with one job. Dependencies point inward: handlers → services →
domain. Nothing in `src/support/` does I/O.

### `src/support/` — pure domain (no I/O, no framework)

- `subtitle/` — the subtitle document: `SubtitleDocument`, `Cue`, timing math,
  style model (`TextStyle`, `CueStyle`, `Effect`), ASS rendering (`ass.rs`),
  frame/time conversions (`frame.rs` — `Fps`, timecodes). Every mutation returns
  `Result<_, SubtitleError>`; the invariants (sorted cues, `start < end`, integer
  frames) are enforced here, not in handlers. Effect → ASS tag table and the
  preview parity rules live in `docs/effects.md`.
- `timeline.rs` — the EDL (see below).
- `transcription.rs` — the persisted transcription status value object.

Pure means testable: every rule here is covered by unit tests in the same files,
with no database, storage, or subprocess involved.

### `src/services/` — orchestration around external tools

- `whisper.rs` — whisper.cpp invocation: extract a 16 kHz mono wav (ffmpeg), run
  `whisper-cli -oj`, parse its JSON into frame-aligned cues, build the
  `SubtitleDocument` (long cues split at word boundaries).
- `export_files.rs` — render the current document as SRT / VTT text.
- `export_video.rs` — build the ffmpeg filter graph (cut list → concat →
  scale/crop → burn ASS), spawn ffmpeg, read `-progress pipe:1` for job progress.

These translate between the pure domain and subprocess/filesystem reality.

### `src/http/handlers` — thin request/response adapters

One module per resource (`projects`, `project_subtitles`, `project_timelines`,
`project_transcriptions`, `project_exports`, `project_export_jobs`,
`project_videos`). Handlers validate input (`#[laravel::input]`), call domain
code or services, and serialize JSON. No business rules live here beyond
validation and status codes.

### Frontend mirrors the domain

`lib/` (repo root) holds pure TypeScript twins of the Rust domain —
`subtitle.ts`, `timeline.ts`, `time.ts`, `style.ts`, `editor-doc.ts`, `undo.ts` —
so cue/segment math runs client-side with the same semantics and is unit-tested
with vitest. `resources/js/lib/` holds thin fetch clients (`subtitleApi.ts`,
`timelineApi.ts`, `projectApi.ts`) and UI logic; `resources/js/components/editor/`
holds the panels.

## Data flow

```
upload ──▶ probe ──▶ transcribe ──▶ document ──▶ edit ──▶ export
  │          │           │             │           │         │
  │          │           │             │           │         ├─ SRT/VTT/ASS download
  │          │           │             │           │         └─ MP4 burn-in (queued job)
  ▼          ▼           ▼             ▼           ▼
videos/{id}/  projects   projects/{id}/ projects/{id}/ timeline + subtitle docs
source.mp4   table row   transcription.json  subtitle.json  (PUT, last-write-wins)
```

1. **Upload** — `POST /api/projects` stores the mp4 at
   `storage/app/videos/{id}/source.mp4`.
2. **Probe** — ffprobe in the same request yields fps (exact rational), width,
   height, `durationFrames`; all persisted on the `projects` row. Frame counts,
   not seconds, are the canonical clock everywhere after this.
3. **Transcribe** — `POST /api/projects/{id}/transcribe` queues a `Transcribe`
   job (`src/jobs/transcribe.rs`): wav extract → whisper.cpp → cues snapped to
   frames → `subtitle.json` written. Status is polled via
   `GET .../transcribe` (`transcription.json`: queued/running/done/error +
   progress).
4. **Document** — `GET/PUT .../subtitle` reads and replaces the whole
   `SubtitleDocument` (last-write-wins; `documentVersion` header). The server
   re-validates on every PUT.
5. **Edit** — the browser editor mutates its local doc + timeline copy (pure
   `lib/` functions) and autosaves with debounced PUTs. Cue timing edits are
   per-frame (frame numbers + timecode input).
6. **Export** —
   - `GET .../export?format=srt|vtt|ass` renders the current document to a file
     download (synchronous).
   - `POST .../export-jobs` with `kinds: ["mp4_shorts","mp4_landscape"]` queues
     `ExportVideo` jobs: the cut list is encoded, the ASS (rendered in output
     time) is burned in, progress is reported 0–100, and the mp4 is served from
     `.../export-jobs/{job}/download` when done.

## EDL model and output-time subtitle semantics

The **timeline** (`src/support/timeline.rs`) is the edit decision list: an ordered
`segments` list of source ranges. Segment order is output order; source ranges
must never overlap.

```json
{ "segments": [{ "id": 1, "sourceIn": 0, "sourceOut": 300 }], "totalFrames": 300 }
```

- `sourceIn` inclusive, `sourceOut` exclusive, both in source frames.
- `totalFrames` = Σ segment durations = the output duration.
- `outputToSource(frame)` maps an output frame to the frame that plays there.
- Mutations: `splitAt`, `deleteSegment`, `trimEdge`, `reorder` (in
  `src/support/timeline.rs`, mirrored in `lib/timeline.ts`).
- The default timeline is the whole source as one segment.

**Subtitles live in output time.** Cue `startFrame`/`endFrame` index the edited
output, not the source. Consequences, all intentional:

- Deleting a segment range cuts cues out of that range and shifts later cues
  left (`SubtitleDocument::cut_range` / `lib/subtitle.ts` `cutRange`), so cue
  timing stays glued to the footage the viewer sees.
- On burn-in the ASS is rendered in output time and the ffmpeg filter applies
  `subtitles=` **after** the cut list is trimmed and concatenated
  (`src/services/export_video.rs` `layout_chain`), so cues land exactly where
  the edit puts them.
- At transcribe time the timeline is still the full source, so source time and
  output time coincide; reconciliation kicks in as soon as the user cuts.

## JSON document schema (`subtitle.json`)

All fields camelCase (`#[serde(rename_all = "camelCase")]` in
`src/support/subtitle/document.rs`). Version: `1`.

```json
{
  "version": 1,
  "fps": { "numerator": 30, "denominator": 1 },
  "baseStyle": {
    "fontFamily": "Impact", "fontSize": 54, "bold": true, "italic": false,
    "primaryColor": { "red": 255, "green": 210, "blue": 0, "alpha": 255 },
    "outlineColor": { "red": 0, "green": 0, "blue": 0, "alpha": 255 },
    "backColor":    { "red": 0, "green": 0, "blue": 0, "alpha": 150 },
    "outlineWidth": 3.0, "alignment": "TopCenter", "marginV": 80,
    "effects": [{ "type": "glow", "strength": 1.5 }]
  },
  "cues": [
    {
      "id": 1, "startFrame": 0, "endFrame": 30, "text": "styled",
      "style": {
        "fontSize": 64,
        "primaryColor": { "red": 255, "green": 0, "blue": 0, "alpha": 255 },
        "effects": [
          { "type": "fadeIn", "ms": 200 },
          { "type": "fadeOut", "ms": 350 }
        ]
      }
    }
  ]
}
```

Field reference:

| Field | Type | Notes |
| --- | --- | --- |
| `version` | u32 | `DOCUMENT_VERSION` = 1 |
| `fps` | `{ numerator, denominator }` | exact rational, both non-zero |
| `baseStyle` | `TextStyle` (optional) | style for cues without an override |
| `cues` | `Cue[]` | sorted by `(startFrame, id)` |
| `cues[].id` | u64 | unique within the document |
| `cues[].startFrame` | i64 | inclusive, output time |
| `cues[].endFrame` | i64 | exclusive, `> startFrame` |
| `cues[].text` | string | |
| `cues[].style` | `CueStyle` (optional) | per-cue override, all fields optional |

`TextStyle` (`src/support/subtitle/style.rs`): `fontFamily`, `fontSize`, `bold`,
`italic`, `primaryColor`/`outlineColor`/`backColor` (`{red, green, blue, alpha}`
u8s), `outlineWidth` (f32), `alignment`, `marginV`, `effects`. `CueStyle` is the
same shape with every field optional. `alignment` is one of `BottomLeft`,
`BottomCenter`, `BottomRight`, `MiddleLeft`, `MiddleCenter`, `MiddleRight`,
`TopLeft`, `TopCenter`, `TopRight` (ASS `an` 1–9). `effects` entries are tagged:
`{"type":"fadeIn","ms":200}`, `{"type":"fadeOut","ms":350}`,
`{"type":"glow","strength":1.5}`.

The server validates every PUT (`SubtitleDocument::validate`): valid fps, valid
cue timing, cues sorted. Invalid documents are rejected with 422 and the
`SubtitleError` message under `errors.document`.

## Persistence

No relational tables for editing state — projects are the only aggregate row
(SQLite, `database/migrations/`), and everything else is per-project JSON on the
`app` storage disk, written atomically (temp file + move):

| File | Contents |
| --- | --- |
| `storage/app/videos/{id}/source.mp4` | uploaded source |
| `storage/app/projects/{id}/subtitle.json` | subtitle document |
| `storage/app/projects/{id}/timeline.json` | EDL |
| `storage/app/projects/{id}/transcription.json` | transcription status |
| `storage/app/settings.json` | app-wide settings (export folder) |
| `storage/app/models/` | downloaded `ggml-*.bin` whisper models |
| `storage/app/database.sqlite` | projects, export jobs, sessions, cache, queue |

Video exports (`{id}-shorts.mp4` / `{id}-landscape.mp4` + their ASS) are the
one exception: they write directly to the user-configured export folder
(`support::settings`, default `<user>/Videos/SubYourVid`), not under
`storage/app/`, so the finished file is already where the user wants it —
no separate download step.

Long-running work (transcription, video burn-in) runs as queued jobs
(`src/jobs/`, `cargo run -- queue:work`) with progress persisted so the HTTP
request never blocks on ffmpeg or whisper.cpp.
