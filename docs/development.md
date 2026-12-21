# Development setup

Self-hosted subtitle studio: upload a video, transcribe it locally with [whisper.cpp](https://github.com/ggml-org/whisper.cpp), edit subtitles frame-accurately in the browser, then export `SRT` / `VTT` / `ASS` files or burn subtitles into the video (9:16 Shorts or 16:9 landscape).

Built with [Laravel for Rust](https://laravel.com/rust/docs) (Axum + Tokio) and an Inertia + React frontend. See [architecture.md](architecture.md), [structure.md](structure.md), and [api.md](api.md) for the deeper reference docs, and the repo root [AGENTS.md](../AGENTS.md) for conventions.

## Requirements

### Running with Docker (recommended)

| Requirement | Notes |
| --- | --- |
| Docker + Docker Compose v2 | Docker Desktop (Windows/macOS) or Docker Engine (Linux) |
| RAM | 8 GB recommended (transcription), 4 GB minimum without transcription |
| Disk | ~4 GB for the image + one Whisper model (see table below) |
| ffmpeg / whisper.cpp | **Not needed on the host** — both ship inside the image |

### Running locally (no Docker)

| Requirement | Notes |
| --- | --- |
| Rust | 1.99 or newer |
| Node.js | 22.18+ (or 24.11+ / 26+) |
| ffmpeg + ffprobe | 6.x or newer, on your `PATH` (video ingest and burn-in) |
| whisper.cpp | `whisper-cli` on your `PATH` (transcription only) |
| SQLite | bundled — no database server needed |
| RAM | 8 GB recommended (transcription), 4 GB minimum |

### Whisper models (approximate)

Models are **not** bundled with the app or the image — you download one once (see [Whisper models](#whisper-models)).

| Model | Download | RAM while transcribing | Notes |
| --- | --- | --- | --- |
| `tiny` | ~75 MB | ~1 GB | Fastest, least accurate |
| `base` | ~140 MB | ~1 GB | Quick drafts |
| `small` | ~470 MB | ~2 GB | Faster, less accurate |
| `medium` | ~1.5 GB | ~5 GB | More accurate, slower |
| `large-v3` | ~3 GB | ~8 GB | **Recommended default** — best accuracy, see `docs/eval/whisper-id-accuracy.md` |

Numbers are rough and depend on audio length and CPU/GPU. RAM is on top of the base requirements above.

### GPU (optional)

`whisper-cli` runs on CPU by default and that's enough for everything above. If it's built with
Vulkan support (`cmake -B build -DGGML_VULKAN=1`, see [whisper.cpp's own Vulkan
docs](https://github.com/ggml-org/whisper.cpp#vulkan-gpu-support)) and a GPU is detected at
startup, the app defaults new projects to GPU and uses roughly the same VRAM as the RAM figures
above — an 8GB card (e.g. an AMD RX 6600 XT) comfortably covers `small`–`medium`. Switch a project
back to CPU from the transcribe dialog's "Lanjutan" (advanced) section at any time; this passes
whisper-cli's `-ng` flag. See [docs/qa/gpu-benchmark.md](qa/gpu-benchmark.md) for measured
CPU-vs-GPU numbers.

The Vulkan-enabled build statically links `vulkan-1.dll`, which normally ships with the GPU driver,
not with whisper.cpp — on a machine with no Vulkan-capable driver at all, launching it would
otherwise be a hard process-start failure rather than a graceful CPU fallback. `services::whisper`
checks for that DLL (system-wide, or bundled next to `whisper-cli.exe` — see `VULKAN_LOADER_DLL` in
`scripts/make-portable.mjs`) before ever requesting the GPU device (`effective_device` in
`src/services/whisper.rs`) and forces CPU instead, surfacing a notice (`gpuFallback` on the
transcription status, i18n in `transcribe.device.gpuFallbackNotice`) rather than crashing.

## Quickstart (Docker — one command)

```sh
git clone https://github.com/IfuuIbad/subyourvid.git
cd subyourvid
docker compose up --build
```

Open <http://localhost:8000>.

- Everything you create persists in `./storage/` on the host: uploaded `videos/`, whisper `models/`, `exports/`, and the SQLite database.
- Whisper models are never baked into the image — download one as described in [Whisper models](#whisper-models).
- A queue worker container (`worker`) runs transcription and export jobs alongside the app.

## Quickstart (local)

```sh
git clone https://github.com/IfuuIbad/subyourvid.git
cd subyourvid
npm ci                 # frontend dependencies
npm run build          # build frontend assets into public/build
cargo run -- key:generate   # creates .env from .env.example and sets APP_KEY
cargo run -- migrate        # creates storage/app/database.sqlite
cargo run                   # serves http://127.0.0.1:8000
```

Open <http://127.0.0.1:8000>. For transcription and export jobs, run a queue worker in a second terminal:

```sh
cargo run -- queue:work
```

For development with hot reload (rebuilds Rust on change, runs the queue worker and Vite together):

```sh
npm run dev
```

`npm run dev` writes `public/hot` so the server points pages at Vite's dev server instead of the
build in `public/build`. If Vite dies without removing it (for example, a background process
killed by a time limit) while the server keeps running, the server probes the dev server's URL
and ignores/deletes a stale `public/hot` on its own (`ignore_stale_vite_hot_file` in `src/app.rs`).
When restarting a production-mode server after a dev session, run `rm public/hot` first anyway as
defense in depth — the guard is primary, this is a backstop.

On Windows use `copy .env.example .env` instead of relying on `key:generate` if you prefer, then set `APP_KEY` with `cargo run -- key:generate`.

## Whisper models

Whisper models are large, so they are downloaded on demand into `storage/app/models/` (in Docker this directory is the mounted `./storage` volume, so models survive image rebuilds).

With the transcription pipeline's `model:download` command:

```sh
cargo run -- model:download small                              # local
docker compose exec app ./subyourvid model:download small      # Docker
```

Or download a ggml model manually into `storage/app/models/` (same namespace the
upstream whisper.cpp download script uses):

```sh
curl -L -o storage/app/models/ggml-small.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
```

### Model AI dashboard page

The same install/uninstall/switch-default flow is available from the app's
**Model AI** dashboard page, without touching the CLI or filesystem: install
a model with a progress bar, uninstall one (blocked while downloading, and
blocked on the last installed model while it's the default — install another
model first), set which installed model the transcribe picker preselects, and
see total disk usage. "Re-download" repairs a corrupt file by re-fetching it;
ggml model files aren't versioned upstream, so there's no separate "check for
updates" — re-download is the honest ceiling of "update". See
[api.md](api.md#model-management-model-ai-dashboard-page) for the endpoints.

## Configuration

Settings live in `.env` (see `.env.example`). The ones you are most likely to touch:

| Variable | Default | Notes |
| --- | --- | --- |
| `APP_URL` | `http://localhost:8000` | Public URL of the app |
| `SERVER_HOST` / `SERVER_PORT` | `127.0.0.1` / `8000` | `0.0.0.0` inside Docker |
| `DB_CONNECTION` / `DATABASE_URL` | sqlite | `sqlite://storage/app/database.sqlite?mode=rwc` |
| `WHISPER_CPP_BIN` | `whisper-cli` | Path to the whisper.cpp CLI |
| `WHISPER_MODELS_DIR` | `storage/app/models` | Where ggml models are stored |
| `WHISPER_VAD_MODEL_URL` | `https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin` | Silero VAD model (whisper.cpp `models/download-vad-model.sh` v5.1.2), auto-downloaded into `WHISPER_MODELS_DIR` when a run has VAD enabled |

### Noise control (transcription)

The transcribe dialog's **Advanced** section exposes per-project noise settings,
persisted with the run: **VAD** (on by default — skips silence/music so whisper
cannot hallucinate subtitles there), **speech sensitivity** (`--vad-threshold`),
**no-speech cutoff** (`--no-speech-thold`), and **denoise** (ffmpeg
`afftdn=nr=12:tn=1` pre-filter on audio extract, off by default).

## Git workflow

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the branch naming, PR, CI, review, and release-tag flow.

## Development commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Server + queue worker + Vite with hot reload |
| `cargo test` | Rust tests |
| `cargo clippy --all-targets` | Lint Rust |
| `npm run check` / `npm run check:fix` | Lint / format frontend |
| `npm run types:check` | Typecheck frontend |
| `npm run e2e` | End-to-end browser flow (`scripts/e2e/run.mjs`) |
| `npm run test:regression` | 12-check regression gate against the **packaged** build — see [CONTRIBUTING.md](../CONTRIBUTING.md#regression-gate--wajib-sebelum-pushrelease); mandatory before push/release |
| `npm run make:portable` | Builds the Windows portable zip (`SubYourVid-win64.zip`), bundling `whisper-cli` + DLLs and the uninstall helper; `VULKAN_LOADER_DLL=<path>` also bundles a Vulkan loader next to it |
| `npm run install:matrix` | Scripted install-flow regression net (`scripts/install-matrix.mjs`) |
| `node scripts/uninstall-matrix.mjs` | Scripted uninstall-flow regression net (7 scenarios) — no npm alias yet, run directly |
| `node scripts/fidelity-capture.mjs` | One-off pixel-fidelity screenshots: live app vs. `docs/design/artifact/` mockup, side by side under `docs/qa/fidelity-proof/`. Needs a running app (`FIDELITY_APP_BASE`, default `:8000`) with a seeded project (`FIDELITY_PROJECT`, default `27`) |
| `node scripts/fidelity-round.mjs` | Same proof, but boots its own throwaway packaged server + data dir on `:8013` and seeds a project first — no manual setup, doesn't touch `:8000` |
| `node scripts/eval-whisper-id/run.mjs --fixture <name> \| --all-fixtures ...` | Whisper Indonesian-accuracy eval harness (WER/CER against hand-verified fixtures). Flags documented in the script's header comment; results in `scripts/eval-whisper-id/results.jsonl`, findings in [docs/eval/whisper-id-accuracy.md](eval/whisper-id-accuracy.md). New fixture source clips: `scripts/eval-whisper-id/flow-prompts.md` (Google Flow prompts) and `fixtures/PENDING.md` (open slots) |
| `cargo run -- route:list` | List routes |

## Restarting the server vs. the queue worker

The server and the queue worker (transcription, export) are two separate
*processes* that happen to run the same binary — `npm run dev:server` /
`npm run dev:queue` both exec `cargo run` locally, and the packaged build
starts `subyourvid.exe` once with no arguments (server) and once with
`queue:work` (queue). Stopping a process **by image name** (`taskkill /IM
subyourvid.exe`, `pkill cargo`, Task Manager's "End task" on the wrong
entry) kills both at once, dropping every open browser connection along
with the worker. Stop the specific PID instead, or:

```sh
laravel queue:restart   # signals only the queue worker to finish its
                         # current job and exit; your supervisor (nodemon,
                         # systemd, the launcher) restarts it from there
```

A transcription or export that looks permanently stuck (dialog shows a
"taking too long" retry prompt, or the job's `reserved_at` row is old) is
usually a queue worker that died mid-job rather than a broken job: Laravel's
worker already reclaims a stale reservation automatically once *any* worker
polls again (lease + heartbeat, renewed while a worker holds the job — see
`queues.md#the-jobs-table`), so check whether a queue worker process is
actually running before assuming the job itself needs a fix.

Failed jobs (`failed_jobs` table) prune automatically after 30 days via the
daily `queue:flush --hours=720` schedule in `src/console/mod.rs`. To clear
rows immediately — e.g. stale entries left by a job that failed to
deserialize during development — run:

```sh
laravel queue:forget <id>       # one row
laravel queue:flush --hours=48  # everything older than 48h
```

## Process lifecycle (closing the app)

**EN:** Closing SubYourVid (the Windows tray app's "Quit", or "Stop") always
leaves zero child processes behind — whisper-cli, ffmpeg, and the queue
worker all die with it, whether or not a transcribe/export was running.
**ID:** Menutup SubYourVid (menu tray "Quit", atau "Stop") selalu
membersihkan semua proses turunan — whisper-cli, ffmpeg, dan queue worker
ikut mati, baik ada transkripsi/export yang sedang berjalan maupun tidak.

### Who spawns what

| Spawner | Child | Lifetime |
| --- | --- | --- |
| Launcher (`bin/launcher/setup.rs`) | server (`subyourvid.exe`), queue worker (`subyourvid.exe queue:work`) | Until the app quits |
| Server, per request | ffmpeg (filmstrip/waveform thumbnails), device-probe whisper-cli | One HTTP request |
| Queue worker, per job | ffmpeg (audio extract, burn export), whisper-cli (`Transcribe`, `Diarize`'s extract step), ffprobe (`has_audio`) | One job attempt |
| Launcher setup steps | `key:generate`, `app:bootstrap`, `migrate --force`, `jobs:reclaim` | Run to completion before the server/worker even spawn — never held open |

### Shutdown policy

**No durable background jobs today.** Transcribe, diarize, and export all
report live progress to the open editor tab and have no mechanism to resume
after an app restart — making them survive a close would mean inventing
that from scratch. So the policy is **cancel-on-close** for every job type:
nothing is designed durable, and per the project's standing preference, no
zombies beats job survival.

| Scenario | What happens | Zero orphans because |
| --- | --- | --- |
| App closed, no active job | Server + queue worker killed | Nothing else to kill — no ffmpeg/whisper-cli child exists yet |
| App closed, transcribe running | Queue worker (and its whisper-cli/ffmpeg child) killed | `ManagedProcess::kill` tree-kills the worker; next launch's `jobs:reclaim` marks the run `error` and deletes the scratch `audio.wav` |
| App closed, export running | Queue worker (and its ffmpeg child) killed | Same tree-kill; `jobs:reclaim` marks the job `failed` and deletes the incomplete `.mp4`/`.log` (and `.ass`/`.srt` siblings) rather than leaving a broken video that looks finished |
| App closed, diarization running | Queue worker (and its ffmpeg child) killed | Same tree-kill; `jobs:reclaim` sets the run to its own `cancelled` state (distinct from `error` — nothing went wrong, the app just closed) |
| Queue worker idle | Killed with the server | No children to orphan |
| Filmstrip/waveform thumbnail mid-generation | ffmpeg dies with the server (same process tree) | Self-healing: both are staleness-checked caches regenerated on the next request; a killed run just never gets to write its cache file |

### How zero orphans is enforced

- **Tree-kill, not single-PID kill** (`src/bin/launcher/process.rs`,
  `ManagedProcess::kill`): Windows' `TerminateProcess` (what
  `Child::kill()` calls) only reaches the one PID it's given — it does not
  cascade to a process's own children, and there's no portable way for the
  launcher to ask the server to shut its own children down first before
  dying. `taskkill /PID <pid> /T /F` extends the kill to the whole tree, so
  a transcribe/export job's whisper-cli/ffmpeg child dies alongside the
  worker that spawned it.
- **Idempotent kill**: `ManagedProcess::kill` is a no-op on a second call
  (`killed` flag), and `setup.rs`'s `Servers` already only holds a process
  across one `Option::take()`, so the Stop button and Quit can never
  double-kill the same tracked process.
- **Startup reclaim, not shutdown cleanup**: because the kill is abrupt
  (`TerminateProcess`/`taskkill`), the worker process gets no chance to run
  its own cleanup code before dying — so cleanup instead runs at the start
  of the *next* launch, in `jobs:reclaim` (`src/support/job_lifecycle.rs`,
  wired into `bin/launcher/setup.rs` right after `migrate --force` and
  before the server/worker spawn). Anything still marked `running`/`queued`
  at that point can only be stale: the worker that would have been running
  it just died with the whole app, and this step runs before a new one gets
  a chance to pick anything up.
- **No PID-reuse risk across restarts**: no PID is ever persisted to disk —
  each launcher run creates a fresh `ManagedProcess` with whatever PID the
  OS hands out that time, so there's nothing stale to leak into the next
  session.

### Verifying it locally

```sh
npm run make:portable                 # build dist/SubYourVid-win64
dist/SubYourVid-win64/subyourvid-launcher.exe   # start it, begin a transcribe or export
tasklist | findstr /I "whisper-cli ffmpeg subyourvid"   # confirms children are running
# now Quit from the tray icon
tasklist | findstr /I "whisper-cli ffmpeg subyourvid"   # must print nothing
```

`cargo test --bin subyourvid-launcher` covers the tree-kill mechanism
directly (`process::tests::kill_takes_down_a_grandchild_process_the_tracked_child_spawned`
spawns a `cmd.exe` that spawns its own `ping.exe` child — standing in for
the server spawning whisper-cli/ffmpeg — and asserts the grandchild is gone
after `kill()`); `cargo test --test job_lifecycle` covers `jobs:reclaim`
cancelling each stale job type and sweeping its temp/partial files.
