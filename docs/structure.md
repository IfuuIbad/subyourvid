# Project structure

Annotated tree of the repository. Layout follows Laravel for Rust conventions
(`src/app.rs` wires everything; see `AGENTS.md`).

```
subyourvid/
├── src/                      # Rust backend (Laravel for Rust / Axum)
│   ├── app.rs                # Application config: migrations, auth, routing, middleware
│   ├── main.rs / lib.rs      # entry point + crate root
│   ├── routes/               # route tables
│   │   ├── web.rs            #   / (Welcome), /dashboard, /editor (+ 404 fallback)
│   │   ├── api.rs            #   /api/* JSON endpoints (see docs/api.md)
│   │   └── channels.rs       #   broadcasting channels (scaffold)
│   ├── http/
│   │   ├── handlers/         # thin request handlers, one module per resource
│   │   │   ├── projects.rs               # upload + probe, project list/show
│   │   │   ├── project_videos.rs         # source video streaming (range requests)
│   │   │   ├── project_subtitles.rs      # subtitle document GET/PUT
│   │   │   ├── project_timelines.rs      # EDL GET/PUT
│   │   │   ├── project_transcriptions.rs # queue + poll transcription
│   │   │   ├── project_exports.rs        # SRT/VTT/ASS file download
│   │   │   ├── project_export_jobs.rs    # queued MP4 burn-in jobs
│   │   │   ├── dashboard.rs / editor.rs / welcome.rs  # Inertia page mounts
│   │   │   └── mod.rs
│   │   └── middleware/
│   │       └── handle_inertia_requests.rs  # shared Inertia props (app name, status)
│   ├── models/               # SQLite models + factories (in the same file)
│   │   ├── project.rs        # Project: probe fields, whisper_model
│   │   ├── export_job.rs     # ExportJob: kind, status, progress, output_path
│   │   └── user.rs           # User (auth)
│   ├── support/              # PURE domain — no I/O, no framework (see docs/architecture.md)
│   │   ├── subtitle/
│   │   │   ├── document.rs   # SubtitleDocument + Cue + invariants + cut_range
│   │   │   ├── frame.rs      # Fps (exact rational), timecodes, frame math
│   │   │   ├── style.rs      # TextStyle / CueStyle / Effect / Alignment / presets
│   │   │   └── ass.rs        # ASS renderer + output layouts (1080x1920, 1920x1080)
│   │   ├── timeline.rs       # EDL: segments, split/trim/delete/reorder, output↔source
│   │   └── transcription.rs  # transcription status value object + storage helper
│   ├── services/             # orchestration around external tools
│   │   ├── whisper.rs        # ffmpeg wav extract + whisper-cli + cue building
│   │   ├── export_files.rs   # SRT / VTT rendering
│   │   └── export_video.rs   # ffmpeg cut-list graph, ASS burn-in, job progress
│   ├── jobs/                 # queued jobs
│   │   ├── transcribe.rs     # Transcribe: wav → whisper → subtitle.json
│   │   └── export_video.rs   # ExportVideo: burn-in per layout
│   ├── config/               # config structs (database, filesystems, services/Whisper, cors)
│   ├── console/              # artisan-style commands
│   │   ├── model_download.rs # `model:download <tiny|base|small|medium|large-v3>`
│   │   └── inspire.rs        # framework sample command
│   ├── events/ / listeners/  # scaffolds (empty)
│   └── testing.rs            # test helpers (e.g. fixture_mp4)
├── lib/                      # PURE TypeScript twins of the Rust domain (vitest-tested)
│   ├── subtitle.ts           # Cue/SubtitleDoc mutators (addCue, splitCue, cutRange, …)
│   ├── timeline.ts           # Segment/Timeline mutators (splitAt, trimEdge, reorder, …)
│   ├── editor-doc.ts         # EditorDoc = timeline + cues, with cue reconciliation
│   ├── time.ts               # Fps + timecode parsing/formatting
│   ├── style.ts              # TextStyle/CueStyle + style presets + resolve()
│   └── undo.ts               # snapshot-based undo/redo
├── resources/js/             # Inertia React frontend
│   ├── app.tsx               # Inertia app bootstrap
│   ├── pages/                # Dashboard.tsx, EditorPage.tsx, Welcome.tsx, Error.tsx
│   ├── components/
│   │   ├── editor/           # PreviewPanel, TimelinePanel, CueListPanel,
│   │   │                     # PropertiesPanel, TimingInspector,
│   │   │                     # TranscribeDialog, ExportDialog
│   │   ├── CheatSheet.tsx    # keyboard shortcut cheat sheet
│   │   ├── ThemeToggle.tsx / LanguageToggle.tsx / ResizeHandle.tsx
│   ├── lib/                  # fetch clients (projectApi, subtitleApi, timelineApi)
│   │                       # + UI logic (export, transcribe, keymap, shortcuts, theme, panels)
│   ├── i18n/                 # en.ts / id.ts message catalogs
│   ├── types/                # editor.ts shared UI types
│   └── welcome/              # Welcome page artwork
├── database/
│   ├── migrations/           # users/cache/jobs/sessions + projects + export_jobs
│   ├── schema/               # schema snapshot (empty until dumped)
│   └── seeders/              # seeder scaffold
├── storage/app/              # runtime data (gitignored)
│   ├── database.sqlite       # SQLite database
│   ├── videos/{id}/source.mp4
│   ├── projects/{id}/        # subtitle.json, timeline.json, transcription.json, exports/
│   └── models/               # ggml-*.bin whisper models
├── tests/                    # Rust feature/direct tests (#[laravel::test]), one file per handler
├── docs/
│   ├── architecture.md       # layers, data flow, EDL + output-time semantics, JSON schema
│   ├── structure.md          # this file
│   ├── api.md                # endpoint reference
│   └── qa/                   # QA gate plans + probe scripts (docs/qa/probes/*.mjs)
├── .agents/skills/           # bundled version-matched Laravel-Rust framework skills/docs
├── docker/ + Dockerfile + docker-compose.yml   # multi-stage image, app + queue worker
├── bootstrap/ssr/            # SSR build output (npm run build:ssr)
├── vite.config.ts / tsconfig.json / package.json
├── Cargo.toml / build.rs / rustfmt.toml
└── probe_*.mjs / *.png       # dev-time UI probes + captured screenshots (QA tooling)
```

## Where each feature lives

| Feature | Backend | Frontend / shared |
| --- | --- | --- |
| Video upload + ffprobe ingest | `src/http/handlers/projects.rs`, `src/support/subtitle/frame.rs` (`Fps`) | `resources/js/pages/Dashboard.tsx`, `lib/projectApi.ts` |
| Source playback (seekable) | `src/http/handlers/project_videos.rs` | `components/editor/PreviewPanel.tsx` |
| Auto-subtitle (whisper.cpp) | `src/services/whisper.rs`, `src/jobs/transcribe.rs`, `src/support/transcription.rs`, `src/console/model_download.rs` | `components/editor/TranscribeDialog.tsx`, `lib/transcribe.ts` |
| Subtitle document (cues, text) | `src/support/subtitle/document.rs`, `handlers/project_subtitles.rs` | `lib/subtitle.ts`, `components/editor/CueListPanel.tsx` |
| Per-frame timing editing | `src/support/subtitle/frame.rs` (timecodes) | `components/editor/TimingInspector.tsx`, `lib/time.ts` |
| Styles & effects | `src/support/subtitle/style.rs`, `ass.rs` | `components/editor/PropertiesPanel.tsx`, `lib/style.ts` |
| Timeline / EDL (trim, split, delete, reorder) | `src/support/timeline.rs`, `handlers/project_timelines.rs` | `lib/timeline.ts`, `lib/editor-doc.ts`, `components/editor/TimelinePanel.tsx` |
| Cue reconciliation on cuts | `SubtitleDocument::cut_range` | `lib/subtitle.ts` `cutRange` (via `lib/editor-doc.ts`) |
| SRT / VTT / ASS export | `src/services/export_files.rs`, `src/support/subtitle/ass.rs`, `handlers/project_exports.rs` | `components/editor/ExportDialog.tsx`, `lib/export.ts` |
| MP4 burn-in (2 layouts) | `src/services/export_video.rs`, `src/jobs/export_video.rs`, `handlers/project_export_jobs.rs` | `ExportDialog.tsx` (video tab), `lib/export.ts` |
| Undo/redo | — | `lib/undo.ts`, `lib/editorKeys.ts` |
| Keyboard shortcuts | — | `lib/keymap.ts`, `lib/shortcuts.ts`, `components/CheatSheet.tsx` |
| Dark / light theme | — | `lib/theme.ts` (localStorage), `ThemeToggle.tsx` |
| English / Bahasa Indonesia | — | `resources/js/i18n/` (localStorage, `LanguageToggle.tsx`) |

## Tests

- **Rust**: `tests/` mirrors the handlers (feature tests with `#[laravel::test]`,
  subsystem fakes), plus direct tests for export video. Domain rules are unit
  tested inside `src/support/**` and `src/services/**` (`#[cfg(test)]`).
- **Frontend**: vitest (`npm run test`) beside the sources in `lib/` and
  `resources/js/lib/` (`*.test.ts`), plus component tests
  (`ExportDialog.test.tsx`).
- **QA probes**: headless-browser scripts in `docs/qa/probes/` with results
  recorded in `docs/qa/core-flow.md` and `docs/qa/ui-regression.md`.
