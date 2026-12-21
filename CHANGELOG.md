# Changelog

All notable changes to SubYourVid are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0-beta.3] - 2026-12-21

### Added
- **Model AI dashboard management**: list installed models (size, default, disk usage), download with progress, uninstall with guards (blocked while downloading or when it's the last+default model), repair by re-download (ggml files aren't versioned upstream - honest ceiling), and set-default; model names parse through a fixed enum (no path traversal,404 test).12 backend tests + bilingual copy.
- **Process lifecycle optimizer**: closing the app now tree-kills child processes (whisper-cli/ffmpeg no longer orphaned - Windows TerminateProcess does not cascade, proven by reproduction test), and a `jobs:reclaim` step on launch closes stale running/queued job states and deletes partial files. Policy: cancel-on-close for every job type (none durable yet), full matrix in `docs/development.md` (EN+ID).
- Windows uninstall helper: `Uninstall SubYourVid.bat` (added to the package by `make:portable`) stops the install's own server/queue process, removes any Desktop/Start Menu shortcut, and — with explicit bilingual consent plus a typed `YES` — backs up project videos to `Desktop\SubYourVid-backup.zip` before deleting the data dir under `%LOCALAPPDATA%\SubYourVid`. Never elevates, never touches the install folder itself. Covered by `scripts/uninstall-matrix.mjs` (7 scenarios).
- **Artifact-fidelity UI stack**: Dashboard, Export dialog, and editor chrome literally ported from the `docs/design/artifact` mockup (dark + light), replacing the earlier Tailwind-interpreted look. Brings per-project status badges + filter tabs, bulk select (delete/export), search by transcript text (not just title), a disk-usage meter with a "free up space" action, a starting-style template picker + save-as-template, a cross-project speaker library (save to library / pick from library / inline rename), a cross-project export history/queue panel, and project duplication ("Save as") — plus three new dashboard nav destinations: Templat, Pembicara, and Model AI.
- **Dual-mode timeline**: a Rows/Lanes toggle in the timeline header. Rows is the existing per-speaker layout; Lanes is a new fixed Subtitle/Pembicara/Video/Audio 4-lane layout with a cached video filmstrip and a decoded audio waveform, both rendered only for the visible scroll window regardless of video length or zoom.
- **Export dialog, deep options**: square 1:1 layout (center-crop, same head/feet-safe framing as Shorts/landscape), resolution/fps/encoder (libx264 / NVENC H.264, with automatic fallback to CPU if the hardware encoder is unavailable or fails to init) and CRF quality controls, burn-subtitle/burn-avatar/separate-SRT toggles, and a rough size/time estimate (labeled as an estimate).
- Indonesian whisper accuracy eval harness (`scripts/eval-whisper-id`): WER/CER scoring against 9 hand-verified fixtures (the original adversarial clip, synthesized loud-BGM/distorted variants, a calm single-speaker control, four real Google-Flow-delivered clips, and a 10-minute real YouTube review), plus a slang/profanity postprocess dictionary (`cok`, `najis`, `majis`→`najis`). Full phase-by-phase findings: `docs/eval/whisper-id-accuracy.md`.
- `make:portable` can bundle `vulkan-1.dll` (the Vulkan loader) next to `whisper-cli.exe` via `VULKAN_LOADER_DLL`, covering machines with a GPU driver that's missing the loader; `vulkan_loader_available` now checks the bundled copy in addition to `%SystemRoot%\System32`. Sourcing a pinned, hash-verified copy of the official LunarG/Khronos redistributable automatically is not wired up yet — this bundles a locally supplied copy and records its sha256.

### Changed
- **Default Whisper model: `small` → `large-v3`.** Measured across all 9 eval fixtures, `large-v3` wins outright on real-world audio (e.g. 63.6%→29.2% WER on a code-switched clip) and only ties `small` on the one structural failure case (overlapping multi-talker speech, which whisper.cpp can't diarize regardless of model). Trade-off: a bigger download (~3 GB vs ~470 MB) and a slower CPU-only run; `tiny`/`base`/`small`/`medium` stay available from the model picker for constrained machines. See `docs/eval/whisper-id-accuracy.md` (Phase 6).
- Theme toggle is now a single sun/moon icon button directly in the dashboard header — no dropdown, no system/light/dark three-state cycle (shortcut id renamed `theme.cycle` → `theme.toggle`). "Tampilkan welcome" moved into the settings-gear menu.
- Dashboard, export dialog, and editor components now use the real `docs/design/artifact` type scale and `--sy-*` tokens throughout (buttons, menus, dialogs, status badges) instead of ad-hoc Tailwind colors/sizes.

### Fixed
- Regression-gate export jobs no longer land in the real `Videos\SubYourVid` folder — the gate now points the packaged app at an isolated export dir before running, and sweeps any stray files as a backstop.

## [0.1.0-beta.2] - 2026-12-14

### Added
- **GUI Launcher** (`SubYourVid Launcher.exe`): first-run progress bar, hidden server, auto-open browser, Stop/Reopen, tray with distinct Stop vs Quit — no terminal window (`start.bat` kept for power users; WebView2 fallback dialog included).
- **Drag-to-position subtitles on the preview**: pointer drag with hit-testing, snap guides, safe-area clamp, live X/Y% readout, scoped Position section (cue/speaker/base) with reset, per-cue persistence, corner-handle resize (Skala/Rotasi/Opasitas fields composed into every effect).
- **Speaker avatar / name display in video**: three modes (subtitle-only default / name-tag / avatar with name fallback), per-speaker upload + tabs, drag placement, size slider, aspect-aware defaults, entrance/exit motion, export via second-input `overlay` (byte-identical output when no avatars configured).
- **Word-level subtitle effects**: `WordBounce` (per-word scale pop) and `WordGlow` (per-word blur pulse) with char-weighted boundaries; builtin presets MrBeast, Karaoke Pop, Neon Glow; render budget as absolute ceiling (100 cues <16 ms measured).
- **Design system v1.0**: canonical `--sy-*` tokens in `docs/DESIGN.md` (dark-first + light parity, WCAG AA checked), azure accent, layered surfaces, Inter/JetBrains Mono; Dashboard, Export dialog, and editor chrome modernized to the artifact mockups.
- **Regression gate**: `npm run test:regression` —12 checks of core flows against the packaged build (fresh install → transcribe → diarize → drag → avatar → export pixel-proof); mandatory before any push/release (CONTRIBUTING).
- Interactive tour (8 steps) + welcome splash; command palette; SaveStatus/toast; properties section collapse; grid align + checkerboard alpha (beta.1 leftovers merged earlier).

### Fixed
- **Install failed when the Windows username/path contains a space or `$`**: `DATABASE_URL`/`WHISPER_CPP_BIN` are now single-quote-wrapped (dotenv-safe); proven with a real `/up`200 from a spaced path; regression test uses real dotenvy + sqlx.
- **Diarization always failed** (`onnxruntime: only one environment is allowed per process`): single process-wide ONNX environment (`src/services/onnx.rs`), all env/session sites audited; "Jalankan ulang" works repeatedly in one worker process.
- **Fresh packaged installs crashed on transcription** (`STATUS_DLL_NOT_FOUND`): `app:bootstrap` now uses the bundled `whisper-cli` next to the exe (no re-download), and both bundle-copy and zip-extract paths carry sibling `*.dll`s; regression gate runs without any seeding workaround.
- **Transcribe progress showed99% while queued forever**: progress is truthful (queued =0%), stuck detection (2 min no progress) stops polling and shows a bilingual retry, `Transcribe` job gets `tries=2` +30s backoff, stale failed_jobs pruned after30 days.
- **Blank page after `vite dev` died**: stale `public/hot` marker is TCP-probed at boot and removed when the dev origin is unreachable (served HTML asserted to reference `/build/assets`, never `localhost:5173`).
- Install hardening: zip magic-byte validation +3-attempt retry with backoff, nonzero-size install check, port-8000 preflight in `start.bat` (bilingual), best-effort `Unblock-File`, `SERVER_PORT` override, SmartScreen guidance in README-USER.
- CI/local parity: `clippy --all-targets -- -D warnings` as the standard, Dockerfile `COPY` for new root asset dirs, CORS default mirrors `app.url`, Docker base `debian:trixie` (glibc for ort).

## [0.1.0-beta.1] - 2026-12-13

First public beta.

### Added
- Auto-subtitles with local whisper.cpp (GPU when available), speaker diarization, per-frame cue editing, style/effects/presets with live preview, burn-in export (Shorts9:16 + landscape16:9), SRT/VTT/ASS import/export, dark/light theme, ID/EN, Docker + portable Windows zip.

### Known issues (fixed in beta.2)
- Install fails with `the environment is invalid: .env line ... (DATABASE_URL)` on Windows usernames/paths containing spaces.
- Diarization fails with `only one environment is allowed per process`.
- Transcribe can stay queued forever after a worker interruption (no progress truth/stuck UI).

[Unreleased]: https://github.com/IfuuIbad/subyourvid/compare/v0.1.0-beta.2...HEAD
[0.1.0-beta.2]: https://github.com/IfuuIbad/subyourvid/compare/v0.1.0-beta.1...v0.1.0-beta.2
[0.1.0-beta.1]: https://github.com/IfuuIbad/subyourvid/releases/tag/v0.1.0-beta.1
