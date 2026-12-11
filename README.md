# SubYourVid

[![CI](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml/badge.svg)](https://github.com/IfuuIbad/subyourvid/actions/workflows/ci.yml)

Self-hosted subtitle studio: upload a video, transcribe it locally with [whisper.cpp](https://github.com/ggml-org/whisper.cpp), edit subtitles frame-accurately in the browser, then export `SRT` / `VTT` / `ASS` files or burn subtitles into the video (9:16 Shorts or 16:9 landscape).

Built with [Laravel for Rust](https://laravel.com/rust/docs) (Axum + Tokio) and an Inertia + React frontend.

## Features
- Video upload with ffprobe ingest (exact fps, dimensions)
- Auto-subtitles: whisper.cpp transcription with model choice (`tiny` / `base` / `small` / `medium` / `large-v3`)
- 4-panel editor: player with frame-accurate subtitle overlay, AE-style timeline (playhead, zoom, drag cues, undo/redo), cue list with per-frame timing inspector, style & effects panel
- Video timeline segments (trim / split / delete / reorder) with subtitle reconciliation
- Export: `SRT` / `VTT` / `ASS`, or burn-in video in 2 layouts — Shorts 9:16 or Landscape 16:9 (with cut list: trim + concat + burn-in)
- Dark / light theme, English / Bahasa Indonesia

## Screenshots

> Placeholders — drop captures into `docs/screenshots/`:

![Editor](docs/screenshots/editor.png)
![Timeline](docs/screenshots/timeline.png)
![Export](docs/screenshots/export.png)

## Documentation

- [docs/architecture.md](docs/architecture.md) — layers, data flow, EDL + output-time subtitle semantics, JSON document schema
- [docs/structure.md](docs/structure.md) — annotated project tree, where each feature lives
- [docs/api.md](docs/api.md) — endpoint reference with real request/response examples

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
| `small` | ~470 MB | ~2 GB | **Recommended default** |
| `medium` | ~1.5 GB | ~5 GB | More accurate, slower |
| `large-v3` | ~3 GB | ~8 GB | Best accuracy |

Numbers are rough and depend on audio length and CPU/GPU. RAM is on top of the base requirements above.

## Quickstart (Docker — one command)

```sh
git clone https://github.com/<your-user>/subyourvid.git
cd subyourvid
docker compose up --build
```

Open <http://localhost:8000>.

- Everything you create persists in `./storage/` on the host: uploaded `videos/`, whisper `models/`, `exports/`, and the SQLite database.
- Whisper models are never baked into the image — download one as described in [Whisper models](#whisper-models).
- A queue worker container (`worker`) runs transcription and export jobs alongside the app.

> **Status (this milestone):** the Docker path is defined but has not yet been exercised on a machine with Docker. The **local path below is verified** and is the primary quickstart for now.

## Quickstart (local — verified)

```sh
git clone https://github.com/<your-user>/subyourvid.git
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

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Server + queue worker + Vite with hot reload |
| `cargo test` | Rust tests |
| `cargo clippy --all-targets` | Lint Rust |
| `npm run check` / `npm run check:fix` | Lint / format frontend |
| `npm run types:check` | Typecheck frontend |
| `cargo run -- route:list` | List routes |

## Ringkasan (Bahasa Indonesia)

Cara pakai singkat:

```sh
git clone https://github.com/<your-user>/subyourvid.git
cd subyourvid
docker compose up --build     # buka http://localhost:8000
```

Tanpa Docker (jalur yang sudah diverifikasi): `npm ci`, `npm run build`, `cargo run -- key:generate`, `cargo run -- migrate`, `cargo run` — buka <http://127.0.0.1:8000>.

Model Whisper tidak disertakan; unduh sekali ke `storage/app/models/` (lihat bagian **Whisper models**). Model `small` (~470 MB, RAM ~2 GB) adalah pilihan default yang disarankan.

## License

Released under the [MIT License](LICENSE).
