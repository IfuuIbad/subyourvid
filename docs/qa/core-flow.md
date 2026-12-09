# Core flow E2E test plan + results — QA gate t_72debd93 (FULL RE-RUN after the 7 fixes)

Scope: upload → probe → auto-subtitle → per-frame edit → effects/colors → export (both layouts),
the EDL cut-flow addition, error paths, and an exploratory (dogfood) pass.

**Gate verdict (re-run): 77 / 78 automated checks pass, 1 fail (XPL-6 console 404 —
new Low bug BUG-8, filed). Every previously-failed case now passes:
U-3, U-4, E-4, S-1, S-2, D-ALL ✓. All 7 original bugs verified fixed.
All P0/P1 items closed; the single new defect is P3.**

## Environment (re-run)

- App: local dev stack on http://127.0.0.1:8000 — server (PID from `target/verify-tests/debug`,
  built 12:22), queue worker (`target/debug`, 12:19) and the static frontend bundle
  (`public/build`, 12:22) all built AFTER the last source edit (12:17) and the fix commit
  `248400a` (12:39 = commit time only), i.e. the stack runs the fixed code. Verified
  behaviourally before starting: `GET /api/projects/{id}` exists, wire doc carries `baseStyle`.
- **Real whisper.cpp this time — no stub:** `WHISPER_CPP_BIN=C:/Users/paimon/AppData/Local/Programs/whisper.cpp/whisper-cli.exe`
  + real `storage/app/models/ggml-small.bin` (487 MB). Benchmarked directly on the fixture:
  3/3 segments, correct text, **6.1 s** for 15 s of audio.
- **New speech fixture** (the sine-only fixture yields no text):
  `%TEMP%\syv-qa\fixture30speech.mp4` — same video as fixture30 (640×360, 30 fps, 15.000 s,
  solid `#101010`) with TTS audio (Windows System.Speech, 3 sentences at 1 s / 6 s / 11 s):
  `ffmpeg -f lavfi -i color=c=0x101010:s=640x360:r=30:d=15 -i speech15.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest fixture30speech.mp4`
- Browser automation: `puppeteer-core` + Chrome stable, headless. Probes in `docs/qa/probes/`
  (all re-run for this gate, logs in `%TEMP%\syv-qa\*.log`):
  - `qa_gate_core.mjs` — upload, probe display, auto-subtitle (real binary), per-frame edit, style persistence
  - `qa_gate_edl.mjs 8` — EDL cut flow + network log + export-duration probe
  - `qa_gate_export.mjs <fresh project>` — export dialog, subtitle downloads, both burn layouts, history/download
  - `qa_gate_fps.mjs` — cue-drag frame accuracy on 25 fps vs 30 fps
  - `qa_gate_exploratory.mjs` — bad-upload UI, fps surfaces, empty states, double-click, rapid undo, huge zoom
  - `qa_dbg_{404,reorder,dash}.mjs` — triage helpers (404 URL, reorder geometry, dashboard text)
- Fixtures (`%TEMP%\syv-qa\`): `fixture30.mp4`, `fixture30speech.mp4`, `fixture25.mp4`,
  `notavideo.txt`, `empty.mp4` (0 bytes).
- Screenshots: `%TEMP%\hermes-shots\qa-core-flow\`.
- `model:download` environment fixed by devops: `cargo run -- model:download tiny` now
  **succeeds** (77.7 MB `ggml-tiny.bin` written, 13:25) — the HF 401 from the first run is gone.

### Probe corrections made during this re-run (test bugs, not app bugs — each justified)

1. **core T-3/T-4 real binary:** the old probe wrote a *placeholder* model for the full run and
   used a sentinel file for the failure case — both were stub hooks. Now: real model restored for
   T-3 (real whisper-cli executes), and T-4 fails the real binary by corrupting the model file
   (restore on exit). T-5 waits extended for real transcription latency.
2. **core T-5 click race:** `Start over` / `Start transcription` were clicked back-to-back with no
   settle time, so the second click could miss the re-rendered picker (run 2 of the gate produced a
   vacuous T-5). Added 500 ms settles + clicked-state notes; run 3 shows a genuine mid-run refresh
   (`Queued…0%` → reload → `Transcribing… 25%` → review).
3. **edl D-1 expectation:** the old assertion hardcoded `endFrame === 75`, which only holds when the
   trim removes ≥ 15 frames of the straddling cue. The documented reconciliation rule
   (`lib/editor-doc.ts` + `cutRange`: cut straddle = `max(end − cut, start)`) gives
   `90 − Δ` for a partial cut. The probe now parses the actual `Source in` from the properties
   readout and asserts `max(75, 90 − Δ)` (observed: sourceIn 83, Δ 8 → 82 ✓) and the exact cue-B
   shift `195 − Δ = 187` ✓ — a stronger check than the old `<` comparison.
4. **edl D-4 grab point:** the reorder drag grabbed the segment's centre, which at the post-zoom
   scroll position sits outside the viewport (x = 2219 > 1600) — `mouse.down()` hit nothing
   (confirmed with `elementFromPoint` → `OUTSIDE_DOCUMENT`), and the drop point `left + 2` landed on
   the 8px trim handle. The probe now scans for a point where `elementFromPoint` is the segment
   body (skipping `cursor-ew-resize` handles) and drops on segment 1's body. Reorder then works.
5. **export X-1 pick-state:** the old assertion expected `Start export` *disabled on open*, but the
   spec/design is "both layouts pre-selected by default" → Start enabled; the correct pick-state is
   uncheck-all → disabled + hint. Rewritten accordingly (default-enabled / disabled+hint /
   re-enabled — all pass).
6. **export empty-history check:** the history block lives in the *video* tabpanel and both panels
   stay in the DOM with `hidden`, so `innerText` on the default *subtitles* tab never contains it.
   The check moved to after the Video-tab switch. The export probe also runs against a **freshly
   uploaded project** (no accumulated jobs) so empty-state and progress are observable.

## 1. Upload + probe

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| U-1 | Valid upload (API + UI) | **PASS** | `POST /api/projects` → 201 `{id:28, fps:30/1, 640×360, 450 frames}`; UI dropzone → `/editor?project=25` (core run) |
| U-2 | Probe accuracy vs ffprobe | **PASS** | API fps/width/height/durationFrames match `ffprobe` of the fixture exactly |
| U-3 | Probed fps/size shown in the editor | **PASS** (was FAIL → BUG-6 fixed) | editor text contains `640` and `30 fps`; header shows the real project name `fixture30speech`, timeline ruler `0:15` (was mock `3:45`) — core run 3 |
| U-4 | Preview plays the uploaded video | **PASS** (was FAIL → BUG-1 fixed) | `<video src="http://127.0.0.1:8000/api/projects/25/video" duration=15>` for the 15 s upload (was `/media/sample.mp4`, 30 s) |
| U-5 | Bad file (`.txt`) | **PASS** | 422 `The video field must be a file of type: mp4.`; UI stays on dashboard, **no project row created** (29 → 29 rows) |
| U-6 | Bad file (0-byte `.mp4`) | **PASS** | 422, no project row created (29 → 29) |

## 2. Auto-subtitle — REAL whisper-cli + ggml-small (no stub)

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| T-1 | Model picker: 3 options, `small` default | **PASS** | radios `small / base / large-v3`, `small` checked |
| T-2 | Missing-model path | **PASS** | model moved aside → "not downloaded yet." + `cargo run -- model:download small` + copy button; restored for the run |
| T-3 | Run → review → accept (real binary) | **PASS** | real whisper-cli on the speech fixture → **review lists exactly 3 rows with the real transcript** (`The quick brown fox jumps fast.` / `Subtitle quality assurance run.` / `Burn the captions on export.`); edit row 1 + exclude row 2 → Accept → server doc = `["EDITED FIRST LINE", "Burn the captions on export."]` (2 cues = rows−1) |
| T-4 | Failed run + retry (real binary) | **PASS** | model file corrupted → `Transcription failed` with the real whisper.cpp error; Retry fails again while corrupt; model restored → Retry reaches review. No stub involved |
| T-5 | Refresh mid-transcribe (BUG-7 fix) | **PASS** | start run → `Queued…0%` → reload → dialog **re-attaches** to `Transcribing… 25%`, `Start transcription` not clickable (no duplicate queue), run reaches review on its own; no crash |

## 3. Per-frame edit precision

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| E-1 | Edit cue at frame N | **PASS** | inspector `In` = 60 → `GET /subtitle` → `startFrame: 60` (debounced autosave) |
| E-2 | Export reflects frame N | **PASS** | SRT head `00:00:02,000 --> 00:00:03,000` for the cue at frames 60–90 (export probe note); VTT/ASS also 200 |
| E-3 | Frame stepping | **PASS** | ArrowRight `0 → 1`, ArrowLeft `1 → 0` |
| E-4 | Non-30 fps project (25 fps) | **PASS** (was FAIL → BUG-3 fixed) | `qa_gate_fps.mjs` 3/3: 25 fps drag by exactly 1 s of pixels → **50 → 75** (was 90), length 30 → 30 (was 36); 30 fps control 50 → 80. Plus exploratory: preview/timeline timecodes agree at 25 fps (`00:00:02:00` @ frame 50) |

## 4. Effects / colours per cue

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| S-1 | Per-cue colour persists | **PASS** (was FAIL → BUG-4 fixed) | set `#ff0000` → reload → still `#ff0000`; server cue carries `style.primaryColor {255,0,0,255}` |
| S-2 | Cue style reaches the export | **PASS** (was FAIL → BUG-4 fixed) | ASS now has a per-cue style: `Style: S0,Arial,48,&H000000FF…` + `Dialogue: …,S0,,…,{\fad(0,300)}BURN TEST LINE ONE` (fadeOut effect too); cue 2 → default `S1`. **Burn:** frame @2.5 s has **13 418 red pixels**, cue-free frame @0.5 s has **0** — the burn job uses the cue style |

## 5. Export — both layouts (fresh project, `qa_gate_export.mjs 29`)

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| X-1 | Layout pick-state + progress | **PASS** | default both pre-selected → Start enabled; uncheck all → disabled + "Select at least one layout."; re-select → enabled; `Queued…/Exporting…` observable; both jobs terminal |
| X-2 | Both layouts burn | **PASS** | shorts job + landscape job `done`, no `Export failed` |
| X-1/2 | Dimensions | **PASS** | ffprobe: `shorts.mp4` **1080×1920** h264 15.000 s, `landscape.mp4` **1920×1080** h264 15.000 s |
| X-3 | Burn visible | **PASS** | frame @2.5 s vs cue-free @0.5 s: baseline bright px `0`, new bright px **14 797** (shorts) / **4 896** (landscape) |
| X-4 | Shorts text position safe | **PASS** | text bbox `y 1741–1797` in 1920 → bottom margin **6.4 %** ≥ 5 %, top 90.7 %, x 142–939 not clipped |
| X-5 | History + downloads | **PASS** | fresh project → `No exports yet.` on the video tab; both jobs "Ready" with Download; button saves `shorts.mp4` (194 304 B); `GET …/download` → 200; SRT/VTT/ASS links all 200 with content |
| X-6 | Export duration = Σ segments | **PASS** | EDL probe D-6: UI cut list persisted (`GET/PUT /timeline`), server `totalFrames 267` = Σ segments, exported MP4 ffprobe **8.900000 s** = 267/30 |

## 6. EDL cut flow (scope addition) — `qa_gate_edl.mjs 8`, 22/22

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| D-1 | Trim edges | **PASS** | +17 px on segment 2 in-edge → `Source in 00:00:02:15 → 00:00:02:23` (75 → 83); straddling cue re-stamped `60–90 → 60–82` = `90 − Δ` (documented `cutRange` straddle rule); cue B `195 → 187` = `195 − Δ` exactly |
| D-2 | Split at playhead | **PASS** | frame 75 → 2 segments; cues byte-identical; readout shows `sourceOut 00:00:02:15` |
| D-3 | Delete middle segment | **PASS** | cue at 150 (inside) **removed**; cue at 300 → **125** (−175 = cut length); 3 → 2 segments |
| D-4 | Reorder segments | **PASS** | drag reorder flips segment order in the UI; cue frames unchanged (stamped/output semantics) |
| D-5 | Undo/redo across mixed ops | **PASS** | Ctrl+Z ×2 reverts the delete (cue 150 back), Ctrl+Shift+Z ×2 re-applies |
| D-6 | Cut list survives reload + drives export | **PASS** | reload keeps the cut list; `totalFrames 267` = Σ segments; export job `done` at **8.900000 s** = Σ segments |
| D-ALL | Cut list persisted to the server | **PASS** (was FAIL → BUG-2 fixed) | network log: `GET/PUT /api/projects/{id}/timeline` fired for every op (8 PUTs), `GET /api/projects/{id}` + `/video` loaded too |

## 7. Error paths

| ID | Case | Result | Evidence |
| --- | --- | --- | --- |
| ERR-1 | Bad upload (UI) | **PASS** | inline error, stays on dashboard, no project created (exploratory) |
| ERR-2 | Failed transcribe + retry | **PASS** | see T-4 — now fails/succeeds via the real binary |
| ERR-3 | `model:download` | **PASS (case updated)** | first run: clean `401`, no corrupt file. Re-run after the devops env fix: `cargo run -- model:download tiny` → `Model downloaded.` (77.7 MB). Failure path is no longer reachable without breaking the network — previously verified |
| ERR-4 | Export with an empty subtitle doc | **PASS** | project 28 with `cues: []` → burn job `done` |

## 8. Exploratory (dogfood) — `qa_gate_exploratory.mjs`, 14/14

| ID | Area | Result | Evidence |
| --- | --- | --- | --- |
| XPL-1 | Double-click | **PASS** | double-click Delete removes exactly **one** cue; double-click split no crash |
| XPL-2 | Rapid undo | **PASS** | 40 × Ctrl+Z → responsive, no pageerror |
| XPL-3 | Empty states | **PASS** | "No cues yet", "No exports yet.", bad-upload state render |
| XPL-4 | Refresh mid-transcribe | **PASS** | see T-5 (re-attach works) |
| XPL-5 | Huge zoom | **PASS** | clamps at 400 / 2, timeline still renders segments |
| XPL-6 | Console health | **FAIL → BUG-8 (Low)** | one `console.error: 404` — `GET /api/projects/{id}/transcribe` on the first Auto-subtitle open for a never-transcribed project (re-attach effect logs it; logic handles it via `response.ok`). All other probes: zero console/page errors |

## Previously-filed defects — re-verification

| Bug | Severity (filed) | Status in this re-run |
| --- | --- | --- |
| BUG-1 uploaded video never plays in the editor | High | **FIXED & VERIFIED** (U-4: real `/api/projects/{id}/video`, 15 s; real name/duration in header & ruler) |
| BUG-2 EDL cut list never persisted | High | **FIXED & VERIFIED** (D-ALL: 8 × `PUT /timeline`; D-6 export = Σ segments 8.900 s) |
| BUG-3 `fps={MOCK_FPS}` corrupts non-30 fps drags | High | **FIXED & VERIFIED** (E-4 3/3: 25 fps 50→75, length preserved) |
| BUG-4 styles/effects neither persisted nor exported | High | **FIXED & VERIFIED** (S-1 reload keeps `#ff0000`; S-2 ASS per-cue style + `\fad`, burned text red 13 418 px vs 0) |
| BUG-5 dashboard shows mock projects | Medium | **FIXED & VERIFIED** (real list: "29 projects", real names/durations/dims, cards link `/editor?project=NN`, zero mock entries) |
| BUG-6 probed fps/dimensions never displayed | Medium | **FIXED & VERIFIED** (U-3: `640` + `30 fps` in the editor) |
| BUG-7 auto-subtitle dialog forgets a running job | Low | **FIXED & VERIFIED** (T-5 re-attaches to `Transcribing…25%`, Start disabled, reaches review) |

## New defect filed this re-run

| Bug | Severity | Title |
| --- | --- | --- |
| BUG-8 | Low (P3) | `GET /api/projects/{id}/transcribe` returns 404 for a never-transcribed project → console error on first Auto-subtitle open (XPL-6) |

## Reproduce

```sh
npm run dev                                   # server :8000 + queue + vite
node docs/qa/probes/qa_gate_core.mjs          # real whisper: needs fixture30speech.mp4 + ggml-small.bin
node docs/qa/probes/qa_gate_fps.mjs
node docs/qa/probes/qa_gate_edl.mjs 8
# export probe needs a project with NO export history:
curl -F "video=@$TEMP/syv-qa/fixture30.mp4;type=video/mp4" http://127.0.0.1:8000/api/projects
node docs/qa/probes/qa_gate_export.mjs <new-id>
node docs/qa/probes/qa_gate_exploratory.mjs
python "$TEMP/syv-qa/check_burn.py"           # X-3/X-4 (needs shorts.mp4 + landscape.mp4 in that dir)
```

Fixtures: `ffmpeg -f lavfi -i color=c=0x101010:s=640x360:r=30:d=15 -f lavfi -i sine=frequency=440:duration=15 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest fixture30.mp4`
(speech variant: TTS 3 sentences → `speech15.wav` at 1/6/11 s over `anullsrc`, muxed the same way).
