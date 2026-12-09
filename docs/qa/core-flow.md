# Core flow E2E test plan + results — QA gate t_72debd93

Scope: upload → probe → auto-subtitle → per-frame edit → effects/colors → export (both layouts),
the EDL cut-flow addition, error paths, and an exploratory (dogfood) pass.

**Gate verdict: 34 / 40 checks pass, 6 fail. 7 defects filed (4 High, 2 Medium, 1 Low) —
card blocked for triage, see the bug-report comments on t_72debd93.**

## Environment

- App: local dev stack (`npm run dev` → cargo server on http://127.0.0.1:8000 + queue worker + vite dev),
  restarted for this gate with the whisper stub wired in (see limitation below).
- Browser automation: `puppeteer-core` + Chrome stable, headless. Probes in `docs/qa/probes/`:
  - `qa_gate_core.mjs` — upload, probe display, auto-subtitle, per-frame edit, style persistence
  - `qa_gate_edl.mjs` — EDL cut flow + network log (does the cut list reach the server?)
  - `qa_gate_export.mjs` — export dialog, subtitle downloads, both burn layouts, history/download
  - `qa_gate_fps.mjs` — cue-drag frame accuracy on 25 fps vs 30 fps
  - `qa_gate_exploratory.mjs` — bad-upload UI, fps surfaces, empty states, double-click, rapid undo, huge zoom
  - `qa_gate_dump.mjs`, `qa_dbg_geom.mjs` — throwaway inspection helpers
- Fixtures (created for this gate, `%TEMP%\syv-qa\`):
  - `fixture30.mp4` — 640×360, 30/1 fps, 450 frames, 15.000 s, solid `#101010` + 440 Hz sine
    (solid background makes burned-in subtitle pixels detectable).
  - `fixture25.mp4` — 320×240, 25/1 fps, 150 frames, 6.000 s (non-30 fps repro).
  - `notavideo.txt`, `empty.mp4` (0 bytes) — bad-upload inputs.
- Screenshots: `%TEMP%\hermes-shots\qa-core-flow\`.
- **Environment limitation (stated up front):** no `whisper-cli` on this machine and
  `https://huggingface.co/ggml-org/whisper.cpp/resolve/main/*.bin` returns **HTTP 401** here
  (direct *and* via `hf-mirror.com`), so a *real* whisper.cpp run is impossible in this environment.
  The transcription pipeline (queue, progress states, `-ojf` JSON → cues, review/accept, failure/retry)
  is exercised with the whisper CLI **stub** from the previous gate plus a placeholder `ggml-small.bin`.
  Everything else (upload, ffprobe ingest, editing, EDL, burn-in export, ffprobe verification) runs
  against real code and real ffmpeg.
  Not covered by design: whisper recognition accuracy; `model:download` success (blocked by the 401 — see ERR-3).

Result legend: PASS / FAIL / BLOCKED(env).

## 1. Upload + probe

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| U-1 | Valid upload (API + UI) | **PASS** | `POST /api/projects` → 201 `{id:5, fps:30/1, 640×360, 450 frames}`; UI dropzone → `/editor?project=<id>` |
| U-2 | Probe accuracy vs ffprobe | **PASS** | API fps/width/height/durationFrames match `ffprobe` of `fixture30.mp4` exactly |
| U-3 | Probed fps/size shown in the editor | **FAIL** → BUG-6 | no fps/dimensions/duration anywhere in the editor; header shows the mock name "Product launch teaser", timeline ruler shows mock `3:45` for a 15 s clip (`qa_gate_core.mjs`) |
| U-4 | Preview plays the uploaded video | **FAIL** → BUG-1 | `<video>` = `/media/sample.mp4`, `duration: 30` for a 15 s upload (`02-editor-after-upload.png`) |
| U-5 | Bad file (`.txt`) | **PASS** | 422 `The video field must be a file of type: mp4.`; UI shows "Upload failed — try again", stays on dashboard, **no project row created** (ids 1–11 are all valid uploads) |
| U-6 | Bad file (0-byte `.mp4`) | **PASS** | 422, no project row created |

## 2. Auto-subtitle (stub CLI — see limitation)

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| T-1 | Model picker: 3 options, `small` default | **PASS** | radios `small / base / large-v3`, `small` checked (`03-transcribe-picker.png`) |
| T-2 | Missing-model path | **PASS** | "The small model is not downloaded yet." + `cargo run -- model:download small` + copy button (`04-…`) |
| T-3 | Run → review → accept | **PASS** | queued → running (progress) → review 3 rows → edit row 1, exclude row 2 → Accept all → server doc = `["EDITED FIRST LINE", "Final line to accept"]` (2 cues, excluded row absent) |
| T-4 | Failed run + retry | **PASS** | stub crash → "Transcription failed" + error text `whisper.cpp failed: stub whisper.cpp: simulated crash`; Retry fails again while the crash persists; Retry succeeds after the cause is removed (`10-`, `11-`) |
| T-5 | Refresh mid-transcribe | **PASS** (obs. LOW-1) | reload while `Queued… 0%` → no crash, no console error; dialog reopens at the picker (no resume), job keeps running server-side and completes |

## 3. Per-frame edit precision

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| E-1 | Edit cue at frame N | **PASS** | inspector `In` = 60 → `GET /subtitle` → `startFrame: 60` (autosave, 800 ms debounce) |
| E-2 | Export reflects frame N | **PASS** | SRT `00:00:02,000 --> 00:00:03,000` = 60/30 s exactly |
| E-3 | Frame stepping | **PASS** | ArrowRight `frame 0 → 1`, ArrowLeft `1 → 0` |
| E-4 | Non-30 fps project (25 fps) | **FAIL** → BUG-3 | `qa_gate_fps.mjs`: drag the cue by exactly 1 s of pixels (109 px) → **startFrame 50 → 90** (correct: 75) and **length 30 → 36 frames** (correct: 30). 30 fps control: 50 → 80 exactly. `TimelinePanel` is handed `fps={MOCK_FPS}` (`EditorPage.tsx:625`) while the document uses 25 fps |

## 4. Effects / colours per cue

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| S-1 | Per-cue colour persists | **FAIL** → BUG-4 | set `#ff0000` in "This cue only" → reload → `#ffffff`; `GET /subtitle` cue has `style: null` (`cueStyles` lives only in React state, `EditorPage.tsx:661`) |
| S-2 | Cue style reaches the export | **FAIL** → BUG-4 | exported ASS has a single default `Style: S0,Arial,48,&H00FFFFFF…` and no per-cue override; the burn job passes `TextStyle::default()` (`src/jobs/export_video.rs:23`); `SubtitleDocument` has no style field on the wire |

## 5. Export — both layouts

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| X-1 | Shorts 9:16 burn | **PASS** | `shorts.mp4` ffprobe **1080×1920**, 15.000 s, h264+aac |
| X-2 | Landscape 16:9 burn | **PASS** | `landscape.mp4` ffprobe **1920×1080**, 15.000 s |
| X-3 | Burn visible | **PASS** | frame @2.5 s vs cue-free frame @0.5 s: baseline bright px `0`, new bright px **14 797** (shorts) / **4 896** (landscape) |
| X-4 | Shorts text position safe | **PASS** | text bbox `y 1741–1797` in 1920 → bottom margin **6.4 %** ≥ 5 %, top 90.7 %, x 142–939 not clipped |
| X-5 | History + download | **PASS** | both jobs "Ready" with Download; button saves `landscape.mp4` (188 156 B); `GET …/download` → 200; SRT/VTT/ASS links all 200 with content |
| X-6 | Export duration = Σ segments | **PASS** | `PUT /timeline [0–75],[150–300]` → `totalFrames 225` → exported MP4 ffprobe **7.500000 s** = 225/30 |
| — | Empty-state / pick-state (UI) | **PASS** | "No exports yet."; uncheck both layouts → Start disabled + "Select at least one layout." (both layouts pre-selected by default) |

## 6. EDL cut flow (scope addition)

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| D-1 | Trim edges | **PASS** | drag segment 2 in-edge +20 px → readout `Source in 00:00:02:15 → 00:00:06:15` (75 → 195); straddling cue clamped `endFrame 90 → 75`; later cue shifted left |
| D-2 | Split at playhead | **PASS** | frame 75 → 2 segments (`00:00:00:00 – 00:00:02:15` / `… – 00:03:45:00`), cues byte-identical |
| D-3 | Delete middle segment | **PASS** | cue at frame 400 (inside) **removed**; cue at 600 → **175** (−425 = cut length); segment count 3 → 2 |
| D-4 | Reorder segments | **PASS** | segment order swapped in the UI; cue frames unchanged (stamped/output semantics) |
| D-5 | Undo/redo across mixed ops | **PASS** | Ctrl+Z ×2 reverts the delete (cue 400 back), Ctrl+Shift+Z ×2 re-applies it |
| D-ALL | Cut list persisted to the server | **FAIL** → BUG-2 | network log over the whole EDL pass: **zero** `/timeline` calls — only `GET/PUT /subtitle`. The frontend never reads or writes `PUT /api/projects/{id}/timeline`, so every export falls back to the full source (15.000 s) no matter what the UI shows |

## 7. Error paths

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| ERR-1 | Bad upload (UI) | **PASS** | inline "Upload failed — try again", stays on dashboard, no project created |
| ERR-2 | Failed transcribe + retry | **PASS** | see T-4 |
| ERR-3 | `model:download` failure | **PASS** | `cargo run -- model:download tiny` → clear `401 Unauthorized: Invalid username or password`, models dir left empty (no `.part`/corrupt file) |
| ERR-4 | Export with an empty subtitle doc | **PASS** | project 6 (`cues: []`) → burn job `done` |

## 8. Exploratory (dogfood)

| ID | Area | Result | Evidence |
| --- | --- | --- | --- |
| XPL-1 | Double-click | **PASS** | double-click "Add cue at playhead" → 1 new cue (batched, no dupe storm); double-click "Delete" → exactly **one** cue removed (selection cleared after first); double-click "Split at playhead" → no crash/pageerror |
| XPL-2 | Rapid undo | **PASS** | 40 × Ctrl+Z in a row → no pageerror, app still responsive, history bottoms out cleanly |
| XPL-3 | Empty states | **PASS** | "No cues yet", "No exports yet.", bad-upload state all render |
| XPL-4 | Refresh mid-transcribe | **PASS** (obs. LOW-1) | see T-5 |
| XPL-5 | Huge zoom | **PASS** | 30 × zoom-in clamps at slider max 400, 60 × zoom-out clamps at min 2, timeline still renders segments |
| XPL-6 | Console health | **PASS** | zero console errors / pageerrors across the core, EDL, export and exploratory runs (the only 422 is this suite's own intentional bad-upload case) |

## Filed defects (comments on t_72debd93)

| Bug | Severity | Title |
| --- | --- | --- |
| BUG-1 | **High** | Uploaded video never plays in the editor — preview/header/timeline are hard-coded mock data |
| BUG-2 | **High** | EDL cut list is never persisted (no `/timeline` call from the frontend) → exports ignore all cuts |
| BUG-3 | **High** | Timeline drags corrupt cue timing on non-30 fps projects (`fps={MOCK_FPS}`) |
| BUG-4 | **High** | Per-cue/base styles and effects are neither persisted nor exported |
| BUG-5 | Medium | Dashboard renders three hard-coded fake projects; cards open the editor without a project id |
| BUG-6 | Medium | ffprobe results (fps / dimensions / duration) are never displayed anywhere |
| BUG-7 | Low | Auto-subtitle dialog forgets a running job after a refresh (no resume) |

## Reproduce

```sh
npm run dev                 # server :8000 + queue + vite
node docs/qa/probes/qa_gate_core.mjs
node docs/qa/probes/qa_gate_edl.mjs 8
node docs/qa/probes/qa_gate_export.mjs 8
node docs/qa/probes/qa_gate_fps.mjs
node docs/qa/probes/qa_gate_exploratory.mjs
```

Fixtures: `ffmpeg -f lavfi -i color=c=0x101010:s=640x360:r=30:d=15 -f lavfi -i sine=frequency=440:duration=15 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest fixture30.mp4`
