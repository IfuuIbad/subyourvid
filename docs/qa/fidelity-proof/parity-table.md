# Artifact fidelity — functional & visual parity table

Originated on `feat/artifact-fidelity` (rounds 1–2); round 3 (export-deep)
continues it on `feat/export-deep`. Method: literal DOM/class port from
`docs/design/artifact/*.html` (bundler exports), pixel-proof via
`scripts/fidelity-capture.mjs` → `docs/qa/fidelity-proof/*_sidebyside.png`.

## Round 2 — measurement fairness + numbers

Round 1's "pixel-proof" was comparing apples to oranges in two ways, both now fixed:

1. **Artifact file swap.** `scripts/fidelity-capture.mjs` had `dashboard_light` pointed at
   `5f1e7960-…html` ("Export dialog (light)") and `export_light` pointed at
   `f3162bc2-…html` ("Dashboard (light)") — backwards. The "CATASTROPHIC 84.58% dark body"
   finding was this bug: the dashboard app screenshot was being diffed against the export
   dialog's modal mockup (a big black video-preview panel on a grey overlay), not against the
   actual dashboard mockup. **There is no light-theme dark-body defect in the app** — confirmed
   visually post-fix, the dashboard light-theme body renders light end to end. Fixed by
   swapping the two `artifact:` filenames back.
2. **Capture-size mismatch.** The dashboard pair used `fullPage: true` (app: 1440×2182,
   artifact: 1440×900/940) while editor/export already used `fullPage: false`. Dashboard now
   also captures at the fixed 1440×900 viewport, scroll position 0, matching the artifact's
   single-viewport mockups.
3. **Editor/export state mismatch.** The capture pointed `/editor?project=1`, a real dev-DB
   project with 0 cues, so the Properties panel was in its empty/no-selection state while every
   editor/export artifact mockup shows a cue selected. Re-pointed to project 27 (`ar_sejam`, a
   real project with 6 cues) and the script now clicks the first `[data-cue-row]` before
   screenshotting, matching the mockups' "cue selected" structural state. Also found and fixed:
   the app's first-run `FirstRunHint` banner (`subyourvid.hintDismissed` in localStorage) was
   still showing during capture, pushing every row below it down ~45px versus the mockups
   (which depict an experienced user, no banner) — now dismissed via the same `addInitScript`
   that already seeds theme/locale/tour state.

**Content parity.** The two reference mockups per surface are themselves different
authoring generations — e.g. the dashboard *light* artifact shows 8 fictional demo projects
with its own tab/sort chips, while the dashboard *dark* artifact happens to be a snapshot of
real app data (same 30/16/8/4/8/2 counts as the live app). There is no way to seed the app
with the mockups' exact demo content (thumbnails are real video frames, not reproducible).
**Chosen approach: mask, not seed.** `docs/qa/fidelity-proof/_diff.py` now excludes
content-driven rectangles (project grid, sidebar model/storage list, cue list, timeline/canvas,
properties-panel fields, device/GPU pill and its rightward cascade) from the scored diff and
reports a `STYLING-ONLY` percentage over everything else (chrome: header, nav rail, section
labels, dialog shell, shared buttons). Mask rectangles are defined and commented in `_diff.py`.

**Numbers** (`python docs/qa/fidelity-proof/_diff.py`, beda jelas = `max(Δr,Δg,Δb) > 24`):

| Pair | FULL-FRAME beda jelas | STYLING-ONLY beda jelas | mean (styling-only) |
|---|---|---|---|
| dashboard_dark | 30.56% | **5.77%** | 4.33/255 |
| dashboard_light | 51.53% | **5.67%** | 4.67/255 |
| editor_dark | 33.25% | 16.77% | 14.77/255 |
| editor_light | 34.70% | 16.97% | 27.40/255 |

Dashboard: the ~5.7% styling-only residual was traced to specific x-ranges (logo wordmark,
search-bar placeholder text, nav-rail text) via a column histogram of the diff mask; cropping
and eyeballing those regions side by side shows **pixel-identical glyphs, colors and borders**
— the residual is anti-aliasing/sub-pixel rendering noise between two independently-rendered
browser pages, not a styling defect. Spot-sampled solid colors confirm exact matches (e.g. the
primary button fill is `(47, 111, 235)` in both the app and the artifact, button height 27px in
both). This is as close to 0% as two independent renders of the same CSS get; there is no
remaining dashboard styling bug.

Editor: did not reach <5% after masking, and forcing it lower would require masking away
literally every remaining row, because every row left in the editor surface collides with a
**pre-existing, already-documented, round-1-accepted interaction-model difference** (Properties
panel: preset grid + "Terapkan ke" vs. the mockup's direct Posisi/Skala/Rotasi/Opacity fields;
cue-list header: "TAKARIR/Tersimpan N" vs. the mockup's "Cue N + search/add icons"; toolbar:
app ships real undo/redo, auto-subtitle, shortcuts-hint, language and theme switches the
mockup doesn't have) — see "Editor" section below, unchanged from round 1. These are
feature-architecture gaps, not CSS gaps, and out of scope for a fidelity pass. Where an atomic
element genuinely exists in both (the "Ekspor" button), it is pixel/token-identical: fill
`(47, 111, 235)` in both, 27px tall in both, same corner radius; the one visible difference is
the artifact's extra download-icon glyph before the label (content, not style). The 14-name
style-preset grid ("Putih Bersih"… "Neon Glow") is also visually identical in both captures,
just vertically offset by the differing panel content above it, which is why it isn't included
in the scored rectangle (a raster diff would misreport the offset as a style mismatch).

## Dashboard (`66a1bbf7…` dark / `5f1e7960…` light)

| Artifact element | Where it lives in app | Status |
|---|---|---|
| Logo + search bar | `DashboardShell` header | done, literal |
| Device pill, language toggle, settings gear | `DashboardShell` header | done, literal (height fixed to 24px) |
| Sidebar nav: Proyek / Templat / Pembicara / Model AI | `DashboardShell` nav, 4 routes | done — all 4 wired to real pages (see below) |
| Sidebar storage box | `DashboardShell` sidebar | ported; kept real "Bebaskan ruang" + "Antrean ekspor" links (not in static mockup) as intentional deviation — removing shipped features to match a static demo would be a regression |
| Project grid cards | `Dashboard.tsx` | done, literal |
| Per-card "⋯" kebab menu (Duplicate, Delete) | `ProjectCardMenu` in `Dashboard.tsx` | **added this round** — this is the fix for "delete project belum ada"; wired to existing `deleteProject`/`duplicateProject` APIs, bilingual confirm dialog |
| "+ Proyek baru" | header button, `startGlobalUpload()` | done |
| Mojibake (`Â·`/`Ã—` instead of `·`/`×`) | `ProjectMeta` | **fixed** |
| Storage label 2-line wrap | `dashboard.storage.label` i18n | **fixed** (shortened to literal artifact copy) |
| Button corner radius 10px vs 6px | `lib/buttons.ts` `btnBase` | **fixed** sitewide (`rounded-sm` per DESIGN.md) |

## Templat (new page, `TemplatesPage.tsx`)

No literal reference exists — the artifact only renders the Proyek route; Templat/Pembicara/Model AI are nav destinations with no mockup body. Built honestly: reuses the real `TemplatesSection` component (not duplicated), `allowSubtitleImport={false}` since there's no live cue document outside a project. Applying a template sets a "default starting style" used by new uploads (`lib/templates.ts`).

## Pembicara (new page, `SpeakersPage.tsx`)

Same caveat as above. Does not reuse `SpeakersDialog` (needs a live project) — built around the existing cross-project speaker-library API (`speakerLibraryApi.ts`): create (color+name), list, avatar upload, delete. No rename — backend has no update endpoint for library speakers (honest gap, no new endpoint added since task said "no new backend unless trivial").

## Model AI (new page, `ModelsPage.tsx`)

Same caveat. Lists all models from existing `GET /api/models` (tiny/base/small/medium/large-v3), install/download/cancel via existing `/api/models/{model}/download` endpoints, detected device/backend line. No new backend added.

## Export dialog (`8468db6c…` dark / `5f1e7960…` light)

### Round 3 — export-deep (2026-12-18): previously-missing controls built

All rows below marked "not built" in round 2 are now backed end to end
(`src/services/export_video.rs`, `src/models/export_job.rs`,
`src/http/handlers/project_export_jobs.rs`, `ExportDialog.tsx`,
`resources/js/lib/export.ts`). Verified via a real ffmpeg+ffprobe
integration test (`tests/export_video.rs`,
`square_layout_with_custom_fps_resolution_and_quality_produces_the_requested_output`)
that exports a square 720×720 @24fps CRF-30 libx264 video and checks the
output's actual resolution/fps/codec/bitrate — not just that the request was
accepted.

| Artifact element | Where it lives in app | Status |
|---|---|---|
| Format segmented control | `ExportDialog.tsx` | done — app additionally has VTT (real capability beyond the mockup, not a bug) |
| Layout cards: 16:9 Lanskap, 9:16 Vertikal, **1:1 Persegi** | `ExportDialog.tsx`, `ExportKind::Mp4Square` | **done, all 3** — square added this round: center-crop to 1:1 (same `scale+crop` pattern already used for the other two aspects, not pad — matches the mockup's cropped preview thumbnail, and avoids introducing letterbox bars nothing else in the app does) |
| Resolution dropdown | `ExportDialog.tsx` (480/720/1080/1440/2160), `ExportJob.resolution_height` | **done** — height override, width derived to keep source aspect ratio, both dims forced even (`& !1`) for yuv420p |
| Frame rate dropdown | `ExportDialog.tsx` (24/25/30/50/60), `ExportJob.fps` → `-r` | **done** |
| Encoder dropdown + GPU badge | `ExportDialog.tsx`, `Encoder::{Libx264,H264Nvenc}`, `whisper::gpu_hint()` via `/api/export-settings` | **done** — GPU badge is a best-effort hint (Vulkan loader presence), not NVENC-specific proof; the real safety net is runtime fallback to libx264 if the hardware encoder actually fails. **No AV1/SVT-AV1 encoder was added** — the artifact mockup only ever shows "NVENC H.264", so SVT-AV1 was out of scope by design, not an oversight (manager-confirmed correct scope call) |
| Quality/CRF slider | `ExportDialog.tsx`, `ExportJob.crf` → `-crf`/`-cq` | **done** |
| Burn-subtitle / avatar / separate-.srt toggles | `ExportDialog.tsx`, `ExportJob.{burn_subtitles,burn_avatars,separate_srt}` | **done** — turning off `burn_subtitles` skips the ASS burn stage entirely (no `.ass` file written); `separate_srt` writes a `.srt` alongside the video independent of the burn toggles |
| Size/time estimate line | `ExportDialog.tsx` (`estimateExport()` in `lib/export.ts`) | **done** — labeled "Perkiraan" (estimate); a bitrate-heuristic (CRF/resolution) × duration calculation, not a measured value, same honesty framing as the mockup itself (mockup also just says "Perkiraan") |
| Destination path + Save/Telusuri | `ExportDialog.tsx` folder field + Save | done, different control (text field vs. native browse dialog) — accepted as an equivalent, already-real mechanism, **pre-existing, not part of this round** |

**Remaining honest gaps, not fixed this round (out of scope per the manager's ask):**

- The dialog shell is `max-w-lg` (512px), unchanged since before this round.
  The artifact's export dialog is noticeably wider (~642px). This was always
  true, but is more visible now that the dialog has six more control rows —
  nothing is clipped or broken, but side by side the app dialog reads
  noticeably narrower/denser than the mockup. Noted, not changed (would be a
  dialog-shell-wide change, out of the "wire the controls" scope).
- The outer dialog splits subtitle-file export ("Berkas takarir") and video
  export ("Video (MP4)") into two tabs; the mockup shows one dialog with an
  inline `Format: MP4 / SRT / ASS` segmented control instead. This tab split
  pre-dates this round (introduced in `545d730`, restyled in `79b0778`) — not
  introduced or changed here.
- The "Folder hasil export" direct-to-folder block (save-on-export to a
  configured folder) has no mockup equivalent at all — also pre-existing
  (`545d730`), not part of this round.

**Numbers** (`python docs/qa/fidelity-proof/_diff.py`, beda jelas = `max(Δr,Δg,Δb) > 24`):

| Pair | FULL-FRAME beda jelas | STYLING-ONLY beda jelas | mean (styling-only) |
|---|---|---|---|
| export_dark | 11.60% | 20.88% | 16.92/255 |
| export_light | 74.84% | 34.21% | 38.52/255 |

Unlike the dashboard/editor masks (page chrome at fixed coordinates), the
export dialog is a centered flex modal whose box size tracks its own content
— the app's `max-w-lg` dialog (narrower, see gap above) and the artifact's
wider dialog don't share the same left/top edge, so a same-coordinate pixel
diff can't do row-for-row alignment here the way it can for the dashboard/
editor page chrome. `EXPORT_MASK` only drops page content outside the union
of both dialogs' boxes; it does not and can't claim internal row alignment.
The much higher FULL-FRAME number for `export_light` (74.84% vs 11.60% dark)
is a measurement artifact of comparing two near-black dark-theme regions
(small raw diff magnitude even when misaligned) against two light/white
regions (any misalignment reads as a much bigger numeric diff) — not a real
regression in light-theme fidelity; the STYLING-ONLY numbers (20.88% /
34.21%) and the side-by-side PNGs are the more honest signal here. These
numbers are not comparable to the dashboard's 5.77%/5.67% for that reason —
reported as-is rather than tuned down, per the no-faking-it-honest standard
this whole table holds everything else to.

## Editor (`62683541…` dark / `285741f8…` light)

| Artifact element | Where it lives in app | Status |
|---|---|---|
| Top bar: breadcrumb, Pembicara/Transkripsi-ulang/Ekspor buttons | `EditorPage.tsx` toolbar | done, app toolbar additionally has undo/redo, auto-subtitle, keyboard-shortcut hint, language and theme switches — real shipped features beyond the static mockup, kept (not a bug) |
| Cue list (left panel) with per-speaker filter chips | left panel | present; literal filter-chip row not independently re-verified against a populated project (test project used for capture had no cues) |
| Timeline with per-speaker colored cue track | bottom timeline | done, structurally equivalent |
| **Properties panel: direct font/size/color/position/scale/rotation/opacity editing per cue** | app's right panel ("PROPERTI") | **different interaction model** — app uses a preset style-card grid + "Terapkan ke" scope picker, not direct per-cue transform/typography controls shown in the mockup. This is a deep, pre-existing feature-architecture difference (preset-based styling vs. freeform per-cue editing), not a CSS/pixel gap. Reworking it is a substantial redesign of the core editing surface, out of scope for a fidelity pass — documented honestly rather than reinterpreted under deadline. |

## Tokens reference (`tokens.html`)

Not a real app surface (no "browse design tokens" page exists or is implied anywhere else in the app). `docs/DESIGN.md` already states the `--sy-*` custom properties as canonical and they're what `tailwind.config.js` maps onto — verified no stray hex was introduced by this round's new code (`DashboardShell.tsx`, `TemplatesPage.tsx`, `SpeakersPage.tsx`, `ModelsPage.tsx` all use `--sy-*`-backed Tailwind utilities only).

## Gates

- Side-by-side proof images: `docs/qa/fidelity-proof/{dashboard,export,editor}_{dark,light}_sidebyside.png` — committed.
  Round 3 regenerated only `export_{dark,light}_*` (the surface this round
  touched); `dashboard_*`/`editor_*` images are carried over from round 2,
  unchanged, since neither surface was touched this round.
- Both themes covered for every surface above.
- i18n: all new strings added to both `id.ts` and `en.ts`.
- `--sy-*` tokens only, no stray hex, in all new/changed components — see
  "Export dialog — video controls" note in `docs/DESIGN.md` for exactly which
  existing tokens the new controls use (no new token was added).
- Round 2: `cargo test` (34 passed), `cargo clippy --all-targets -- -D warnings` (clean),
  `npm run test -- --run` (47 files / 441 tests passed), `npm run types:check` (clean),
  `npm run check` (173 files formatted, 154 files lint/type clean), `npm run build` (clean),
  `npm run test:regression` (12/12 PASS against the existing packaged build — no Rust/TS
  source changed this round, only `scripts/fidelity-capture.mjs` and this doc).
- Round 3 (export-deep, 2026-12-18): see gate numbers in the commit this table
  ships with — full `cargo test`, `cargo clippy --all-targets`,
  `cargo fmt --check`, `npm run check`, `npm run types:check`,
  `npx vitest run`, and `npm run test:regression` all green.
