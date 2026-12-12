# Security audit + repetitive-code cleanup — pre-beta

| | |
|---|---|
| Date | 2026-12-12 |
| Scope | Path traversal (video/thumbnail/export/model file-serving), upload validation, command injection (whisper/ffmpeg), SSRF/local exposure, secret/path leakage, dependency audit, clippy, dead/duplicated-code sweep |
| Method | Read every file-serving handler, every `Command`/`Process` invocation site, the upload validator, the CORS/server-bind config, and the framework source (`laravel-rust-*` crates in the cargo registry) for the primitives those handlers rely on; added failing-first regression tests for each attack class; ran `cargo audit`, `npm audit`, `cargo clippy --all-targets`, `cargo fmt --check`, `cargo test`, `npm run types:check`, `npm run check`, `npm test` |
| Prior docs consulted | `docs/qa/ui-audit.md` (2026-12-12) — read first per instructions; its findings are UI/UX, out of scope here except where they overlapped (F-5 was re-verified, see §2) |

## 1. Security sweep

### (a) Path traversal — file-serving endpoints

Checked every route that serves a file from disk: `GET /api/projects/{project}/video`, `/thumbnail`, `/export`, `/export-jobs/{export_job}/download`, and the model files under `WHISPER_MODELS_DIR`.

**Finding: none exploitable.** Every one of these builds its filesystem path from a value the server already controls, never from an unsanitized request string:

- `{project}` and `{export_job}` are route-model-bound `u64` keys (`laravel-rust-http`'s `RouteModel`/`Bound`): a value that doesn't parse as `u64`, or parses but matches no row, 404s before any handler code runs (`laravel-rust-http-0.2.0/src/routing/model.rs:99,196`). `video_path`/`thumbnail_path`/`output_path` are columns the server itself wrote at upload/export time (`storage/app/videos/{id}/source.mp4`, `.../exports/{name}.mp4`) — the client never supplies a path.
- `{model}` on `/api/models/{model}/download` binds to the `WhisperModel` enum via `FromStr`; an unrecognized string (including a path-traversal-shaped one) fails to parse and the route 404s (`src/services/whisper.rs:66-81`, `src/http/handlers/model_downloads.rs`). `target_path`/`partial_path` then join only `model.file_name()` — a fixed `ggml-<variant>.bin` string — never the request string.
- Every `storage::disk("app")` read/write in the app (`project_subtitles.rs`, `project_timelines.rs`, `support/diarization.rs`, `support/transcription.rs`) builds its path from `project_id: u64`, same guarantee.

**Regression tests added** (`tests/projects.rs::a_malformed_project_id_404s_on_every_project_route`, `tests/model_downloads.rs` additions): malformed/absolute/traversal-shaped ids (`abc`, `-1`, `1.5`, `..%2f..%2fetc%2fpasswd`, `1e9999999999`) against `/api/projects/{id}`, `/video`, `/thumbnail`, and `/api/models/{model}/download` (GET/POST/DELETE) all 404, never 500 or a leaked file.

### (b) Upload validation

`POST /api/projects` (`src/http/handlers/projects.rs`) validates `video: UploadedFile` with `mimes("mp4")`. Checked `laravel-rust-http-0.2.0/src/validation/files.rs` and `http/upload.rs`: the rule checks `UploadedFile::extension()`/`content_type()`, which are **detected from the file's sniffed bytes** (the `infer` crate reading magic numbers), not the client-supplied filename or `Content-Type` header — so renaming an arbitrary file to `clip.mp4` does not pass validation.

Size is capped by the `LimitUploads::megabytes(2048)` + `Timeout::after(10.minutes())` middleware on that route (`src/routes/api.rs:16`), enforced by the framework before the body is buffered.

Filename sanitization: the client-supplied filename is only ever used once, as a fallback for the project's display `name` (`Path::new(&input.video.client_name()).file_stem()`); the on-disk path is always `storage/app/videos/{project.id}/source.mp4`, derived from the DB-assigned id, never the client filename.

**Regression tests added**:
- `tests/projects.rs::a_non_video_renamed_with_an_mp4_extension_is_still_rejected` — plain text content named `clip.mp4` still 422s (proves content-sniffing, not extension-trusting).
- `tests/projects.rs::a_hostile_client_filename_does_not_escape_the_storage_directory` — a `../../../../../../../../tmp/...` client filename still lands at `storage/app/videos/{id}/source.mp4` and nowhere else.
- Pre-existing `uploading_a_non_video_is_rejected_with_422` kept as the baseline case.

### (c) Command injection — whisper/ffmpeg invocation

Audited every subprocess call site: `services/whisper.rs` (`extract_args`/`args`, via `laravel::process::Process`), `services/export_video.rs` (`ffmpeg`/`ffprobe`, via `tokio::process::Command`), `services/diarize.rs` (delegates to `whisper::extract_wav`), and `http/handlers/projects.rs` (`ffmpeg`/`ffprobe` for thumbnail/probe, via `std::process::Command`).

**Finding: none exploitable.** Every call site builds an argument vector with `.arg()`/`.args()` and passes it straight to the OS's process-create API; none shells out through `sh -c`/`cmd /c`, and none interpolates a path or user value into a single command string. A filename containing `; rm -rf /` or backticks is handed to the child process as one literal, unparsed argument — there's no shell in the loop to interpret it.

**Regression test added**: `services/whisper.rs::hostile_video_path_characters_pass_through_as_one_literal_argument` — builds `extract_args` with a path containing `$(rm -rf /)`, backticks, and quotes, and asserts it appears exactly once, verbatim, as a single `OsString` argument.

### (d) SSRF / local exposure — server bind

`laravel-rust-core`'s `Server` config defaults `SERVER_HOST` to `127.0.0.1` (`laravel-rust-core-0.2.0/src/config/server.rs:18`), and the app's own `.env.example` pins it explicitly: `SERVER_HOST=127.0.0.1` / `SERVER_PORT=8000`, with a comment confirming the decision ("binds 127.0.0.1:8000 locally; the Docker image sets 0.0.0.0"). `Dockerfile` and `docker-compose.yml` only set `SERVER_HOST=0.0.0.0` inside the container, where `0.0.0.0` means "every interface inside this container's network namespace," not the host's public interface — the port is exposed to the host only through the explicit `ports: ['8000:8000']` mapping in `docker-compose.yml`.

**Decision, confirmed correct for beta: local/dev runs are localhost-only by default; Docker users opt in to exposing the port via `docker-compose.yml`'s port mapping.** No code change needed; documenting this here closes out the review item.

**Related finding, fixed:** `src/config/cors.rs` had `origins: Allowed::Any` (the framework's own default, left unchanged from scaffolding) on `api/*` with `credentials: false`. Because the SPA is same-origin, this had no legitimate use — but it meant any website the user's browser visited while the local server was running could `fetch()` `/api/*` cross-origin and **read the response** (project list, export status, etc.) and trigger project creation/export/model-download side effects, since CORS with `credentials: false` still permits reading a wildcard-allowed response. This is the same local-dev-server-CSRF class that has hit tools like Jupyter/Ollama in the past. Fixed by pinning `origins` to the app's own `APP_URL` (`Allowed::only([app_url])`), read via the section's `Env` the same way `config/database.rs` and `config/filesystems.rs` already do:

```rust
#[config::section]
fn cors(env: &Env) -> Cors {
    let app_url: String = env.get("APP_URL").unwrap_or_else(|| "http://localhost:8000".to_owned());
    Cors { origins: Allowed::only([app_url]), /* ... */ }
}
```

**Regression tests added** (`tests/api.rs`): `cors_rejects_an_untrusted_origin_on_the_api` (an `https://evil.example` Origin gets no `access-control-allow-origin` header) and `cors_allows_the_apps_own_origin_on_the_api` (the app's configured `APP_URL` origin does).

### (e) Secrets / path leakage in responses

- `.env.example`'s only real secret-shaped values are `APP_KEY` (generated locally / by the Docker entrypoint, never logged) and the optional `SENTRY_DSN`. Neither is read by any handler in `src/http/handlers/`; no response or error body serializes config.
- `ExportJob.error` (surfaced via `GET /export-jobs/{id}`) carries ffmpeg's stderr tail (`stderr_tail`, capped at 2000 bytes) — this can contain local filesystem paths (e.g. the output directory) but never credentials or tokens; ffmpeg/whisper never receive secrets as arguments. Acceptable for a single-user local tool; flagged here for awareness, not changed.
- `APP_DEBUG` is `true` only in local `.env.example`; `docker-compose.yml`'s production environment block sets `APP_DEBUG: 'false'`, so the deployed path doesn't emit framework debug traces.

No fix needed; documenting the review.

### (f) Dependency audit

- **`cargo audit`** (`cargo-audit` installed for this run): `Loaded 1641 security advisories`, `Scanning Cargo.lock for vulnerabilities (429 crate dependencies)` → **0 vulnerabilities**. 3 *yanked-version* warnings (not CVEs) on `serde`/`serde_core`/`serde_derive` 1.0.229 — informational; no High/Critical advisory exists for these, so per the "fix High/Critical only" instruction, no dependency change was made. Worth a routine `cargo update -p serde` next time the lockfile is touched.
- **`npm audit`**: `found 0 vulnerabilities`.

No High/Critical findings in either ecosystem — nothing to fix.

## 2. Cleanup

### Clippy

`cargo clippy --all-targets` before this pass: 7 warnings in `src/` (6 `collapsible_if`, 1 `needless_late_init`) + 4 `await_holding_lock` in `tests/`.

- The 7 `src/` warnings were cheap, mechanical, behavior-preserving fixes (collapsed `if let … { if … }` into `if let … && …`; moved a branched `let x; if {x=..} else {x=..}` into `let x = if {..} else {..}`) — applied in `http/handlers/model_downloads.rs`, `http/handlers/project_diarizations.rs`, `jobs/diarize.rs`, `jobs/model_download.rs`, `support/subtitle/ass.rs`.
- The 4 `await_holding_lock` warnings are in `tests/project_diarizations.rs` and `tests/project_transcriptions.rs`'s `JOB_GUARD` (`std::sync::Mutex<()>`), held across `.await` **by design** — it serializes test functions that each exercise the one global sync queue worker, and each `#[laravel::test]` runs on its own freshly-built runtime/thread, so there's no real cross-task contention for clippy's lint to be warning about. Converting it to an async-aware mutex would change nothing observable and isn't a "cheap" change to verify is risk-free; documented here rather than changed, per the "else document each" instruction.

`cargo clippy --all-targets` after this pass: 0 warnings in `src/`; the 4 documented test-only warnings remain by design.

### Duplicated dialog/polling/progress patterns

Surveyed every `window.setInterval` poll loop in `resources/js` (4 found: diarize status in `EditorPage.tsx`, model-download badges in `TranscribeDialog.tsx`, transcribe-status in `TranscribeDialog.tsx`, export-job status in `ExportDialog.tsx`).

- The diarize poll and the model-badges poll were pure `if (enabled) { const t = setInterval(tick, ms); return () => clearInterval(t) }` boilerplate with no extra logic — duplicated verbatim twice. Extracted a 10-line `useInterval(callback, delayMs | null)` hook (`resources/js/lib/useInterval.ts`, the standard React recurring-callback pattern) and switched both call sites to it. As a side benefit, the diarize poll no longer needed its `eslint-disable-next-line react-hooks/exhaustive-deps` escape hatch, since `useInterval`'s own effect depends only on the numeric delay, not the whole `diarizeStatus` object.
- The transcribe-status poll and export-jobs poll were **not** extracted: each carries real, non-generic logic entangled with the interval itself (an immediate first fire, an in-flight dedup ref, a `cancelled` flag shared between the immediate call and the recurring one, and in the transcribe case 404-tolerant retry). Forcing these into the same hook would mean either losing that logic or bending the hook's shape around two more special cases — the kind of speculative abstraction the task explicitly said not to do. Left as-is.
- Re-checked UI-audit finding **F-5** (`TemplatesSection.tsx` dialogs allegedly hardcoding their own button classes instead of the shared `btnPrimary`/`btnSecondary`): already fixed in the current code — both `ImportPreviewDialog` and `SubtitleImportDialog` use `btnPrimary`/`btnSecondary` from `lib/buttons.ts` (lines 131/139/220/227). No action needed; noting here so it isn't re-flagged as open.

### Dead code / debug artifacts

Searched `src/` and `resources/js/` for `console.log`/`console.debug`, `debugger;`, `dbg!`/`println!`/`eprintln!`, and `TODO`/`FIXME`/`XXX` markers: **none found** in product code. No leftover probe/debug artifacts to remove.

## 3. Evidence

| Check | Result |
|---|---|
| `cargo test` | **207 passed, 0 failed** across all 14 binaries (unit tests in `src/lib.rs` + 13 integration test files), including every new security test below |
| `cargo clippy --all-targets` | 0 warnings in `src/`; 4 documented pre-existing test-only `await_holding_lock` warnings (see §2) |
| `cargo fmt --check` | clean |
| `cargo audit` | 0 vulnerabilities (429 crates scanned); 3 informational yanked-version notices, no High/Critical |
| `npm audit` | 0 vulnerabilities |
| `npm run types:check` (tsc) | clean |
| `npm run check` (lint+format) | `All 143 files are correctly formatted`; `Found no warnings, lint errors, or type errors in 111 files` |
| `npm test` (vitest) | **350 passed, 0 failed** across 39 files (includes the `useInterval` refactor's call sites) |

New/changed security regression tests, all green:
- `tests/projects.rs::a_malformed_project_id_404s_on_every_project_route`
- `tests/projects.rs::a_non_video_renamed_with_an_mp4_extension_is_still_rejected`
- `tests/projects.rs::a_hostile_client_filename_does_not_escape_the_storage_directory`
- `tests/model_downloads.rs::listing_models_reports_every_model_with_its_install_state` (extended with traversal-shaped `{model}` GET/POST/DELETE cases)
- `tests/api.rs::cors_rejects_an_untrusted_origin_on_the_api`
- `tests/api.rs::cors_allows_the_apps_own_origin_on_the_api`
- `src/services/whisper.rs::hostile_video_path_characters_pass_through_as_one_literal_argument`

## 4. Not covered here

- No penetration test against a running instance (all tests are in-process `#[laravel::test]`/ffmpeg-fixture integration tests).
- No fuzzing of the `ass`/`srt`/`vtt` parsers or the subtitle-import client-side code (`.srt`/`.ass`/`.prproj` import is parsed entirely client-side in `resources/js/lib/subtitleImport.ts`; it never reaches the server as a file).
- UI/UX findings from `docs/qa/ui-audit.md` are out of scope except F-5, re-verified above.
