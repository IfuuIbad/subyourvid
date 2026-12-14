# Known risky pairwise interactions

Feature pairs that have broken together before, or are structurally likely to (one feature's
state leaks into another's). Each row names the test that currently covers it — append a row
whenever a new pair is discovered (a bug, or a close call caught in review), so this list only
grows.

| Pair | Why it's risky | Covered by |
| --- | --- | --- |
| VAD + diarize (same job) | Both stages run inside one `Diarize` job/process (`src/jobs/diarize.rs`); a stall in either stage reads as the whole run stuck, historically at 99%. | `scripts/e2e/regression.mjs` → `auto-diarize-vad` (bounded backend-status poll, fails on a stuck terminal state) |
| Packaged build + stale Vite dev marker | `npm run make:portable` run while `npm run dev`'s Vite watcher is live copies `public/hot` into the shipped build; the app then tries to load `localhost:5173`, which isn't running → blank page. | `scripts/e2e/regression.mjs` → `stale-build-guard` |
| Cue position drag + export burn | The drag commits a ratio `style.position` override; the export burn pipeline (`src/services/export_video.rs`) must read the same override, not the alignment default. | `scripts/e2e/regression.mjs` → `export-frame-subtitle-position-proof` |
| Avatar overlay + export burn | Avatar display mode/position is a per-speaker override (`displayMode`, `avatarPosition`); the burn pipeline must composite it, not just the editor canvas preview. | `scripts/e2e/regression.mjs` → `export-frame-avatar-overlay-proof` |
| Export job lifecycle (queued → running → done) + isolated port/data dir | A stuck or forever-polling export job must fail the gate, not hang it; this is the same "stuck at X%" class as diarization, on a different job. | `scripts/e2e/regression.mjs` → `export-landscape` / `export-shorts` (bounded status poll) |
| Reload + both overrides at once | Cue position override and speaker avatar override are saved through two different code paths (subtitle doc PUT vs speaker avatar upload); a reload must rehydrate both, not just whichever one was touched last. | `scripts/e2e/regression.mjs` → `reload-persistence` |
| Bundled whisper-cli (install dir) + first-run download (data dir) | **Found live by this gate, 2026-12-14, not yet fixed.** `app:bootstrap` (`src/console/bootstrap.rs`) only ever checks `DATA_DIR/bin`, never the zip's own bundled `bin/` next to the exe (`scripts/make-portable.mjs`'s `bundleWhisperCli`), so a fresh install always re-downloads whisper-cli. That download (`runtime_deps::ensure_binary`) only extracts the single named binary from the release zip, discarding its required DLLs, so the downloaded whisper-cli crashes instantly (`STATUS_DLL_NOT_FOUND`) the first time transcription runs. Worked around in the test harness by seeding `DATA_DIR/bin` from the install dir's bundle before boot; the underlying bug is still live in `app:bootstrap`/`runtime_deps::ensure_binary`. | `scripts/e2e/regression.mjs` → `packaged-build-fresh-install-boot` (seeds around it) / none yet covers the real download path |

## Pending (Phase 2 — not required for this batch)

Pairs worth a dedicated test once Phase 2 (other old features) is picked up — not blocking this
batch's release gate:

- Word-level effects enum (e.g. `wordBounce`) × export payload serialization.
- Built-in style presets (MrBeast / Karaoke Pop / Neon Glow) × per-cue style override precedence.
- Theme toggle × command palette / tour overlay z-index and contrast.
- Language toggle × tour re-trigger copy (selectors in English-only probes break under `id`).
- Queue worker restart (`laravel queue:restart`) × a job already `running` when it restarts.
