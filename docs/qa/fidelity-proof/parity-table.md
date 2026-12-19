# Artifact fidelity — functional & visual parity table

Branch `feat/artifact-fidelity`. Method: literal DOM/class port from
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

## Round 3 — `feat/editor-percue`: literal-port the Properties panel

Decision B (user-approved): close the round-1/round-2 "different interaction model" gap on the
Editor's Properties panel. Investigated first instead of assumed: `CueStyle.resolve()`
(`src/support/subtitle/style.rs`) already composes base → speaker theme → cue override correctly
(covered by that file's own unit tests), `ass.rs:876-882` already applies it at export render
time, and `lib/styleScope.ts`'s `nextScope`/`defaultScopeFor` already auto-targets the selected
cue the instant one is selected. **Per-cue direct editing already worked functionally before this
round** — `ass.rs`'s existing `per_cue_override_gets_its_own_style` test already proves a font-size
override on one cue produces a distinct ASS `Style:` line while a sibling cue keeps the base one,
which is the acceptance bar for "change one cue, only that cue changes in the export." No backend
change was needed or made.

The actual, scoped gap was `PropertiesPanel.tsx`'s own structure: a flat list of collapsible
`<details>` sections (style/templates/colors/align/position/transitions/effects) behind an
always-visible 3-way scope toggle, versus the artifact's `Gaya`/`Efek`/`Transform` tabs with
inline `Teks`/`Posisi`/`Pembicara` groupings and no visible scope control at all. This round:

- Regrouped the existing sections (verbatim logic — `patch()`, `effectOf`, `toggleEffect`,
  `toggleMotion`, `setTransition`, `ColorField`, `AlignmentDot`, `PresetChip` all unchanged) under
  a `role="tablist"` of Gaya/Efek/Transform, Gaya active by default (matches the artifact's
  `aria-selected="true"` on first load). All three panels stay mounted and toggle via the `hidden`
  attribute rather than conditional unmounting, so every existing substring-based test kept
  passing unchanged.
- Replaced the plain `<select>` speaker-assign control with a pressed-chip row per speaker
  (`data-speaker-chip`), matching the artifact's toggle-chip "Pembicara" picker, wired to the same
  `onCueSpeaker` handler.
- Kept the scope strip ("Terapkan ke" / cue-speaker-base toggle) exactly as-is, unchanged,
  **intentionally** — it's the already-correct default-to-selected-cue mechanism, not something the
  mockup shows an equivalent of, and removing a real shipped mechanism to match a static demo would
  be a regression (same precedent as the dashboard's storage box and export's VTT format elsewhere
  in this doc). This is the one deliberate scope decision in this round most worth a second look.
- Kept presets, Templates, and the 9-point alignment grid working exactly as before (superset of
  the mockup's 3-way horizontal align) — nothing preset/template-related was removed.
- Mapped `transitions` → the "Transform" tab as the closest existing semantic fit. The artifact's
  own capture never showed Transform's content (only Gaya was the active/rendered tab in the
  static snapshot), so this mapping is inferred, not literally captured.

**Pixel-proof.** Re-ran `scripts/fidelity-capture.mjs` (now reading `FIDELITY_APP_BASE` so it can
target a server other than the shared `:8000` one — this worktree's own server ran on `:8010` for
the capture, built assets only, same shared sqlite DB, stopped again afterward; `:8000`, which a
sibling `feat/artifact-fidelity` worktree serves, was never touched). `docs/qa/fidelity-proof/_diff.py`
(ported over from `feat/export-deep`, which had it; it was never on this branch) computes, in
addition to the existing FULL-FRAME/STYLING-ONLY numbers, an **unmasked** diff of just the
right-hand properties-panel column (`x=1133..1440`), since that column is exactly what this round
changed:

| Pair | FULL-FRAME beda jelas | STYLING-ONLY beda jelas | properties-panel column (unmasked) |
|---|---|---|---|
| editor_dark | 33.28% (was 33.25%) | 18.48%¹ | 20.01% |
| editor_light | 34.73% (was 34.70%) | 18.57%¹ | 18.23% |

¹ Not directly comparable to round 2's 16.77%/16.97% — the `EDITOR_MASK`'s panel rectangle shrank
from `(1133,130)-(1440,900)` to `(1133,280)-(1440,900)` so the new tab bar and "GAYA" section
header (now real, comparable chrome) are scored instead of masked away.

**Honest reading of the numbers:** the properties-panel-column percentage barely moved
(19.85%→20.01% dark, pre-existing→18.23% light — within rendering noise). Visually confirmed via
cropped screenshots that the change is real and live (Gaya/Efek/Transform tabs render, Pembicara
chips render) — the flat percentage is unsurprising, not a sign nothing happened: this round closed
the **structural/interaction-model** gap (tabs + direct per-cue edit semantics, which is what
decision B asked for), not the **pixel-density** gap. The artifact's inner rows are compact
28px-tall inline controls with icon-only color swatches and a 3-way horizontal align toggle; the
app still renders its existing multi-line Tailwind cards (full `ColorField` with hex+alpha inputs,
9-point alignment grid, numeric scale/rotation/opacity inputs instead of the mockup's slider). That
remaining gap is a full visual rebuild of every control, not a grouping change, and is out of scope
for this round — logged here rather than silently dropped.

Gates: `cargo build`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (all existing
suites, unchanged, green), `npm run types:check`, `npm run check`, `npm run test -- --run` (47
files / 442 tests, including updated `PropertiesPanel.test.tsx`), `npm run build`,
`npm run test:regression` (12/12 PASS) — all green.

## Round 4 — inner-control density (`feat/visual-density-sisa`)

Closed the two concrete "sisa gap" (remaining gap) items from Round 3's honest-gap log.

**Properties panel.** Found Round 3's branch had an in-flight, uncommitted conversion of
`PropertiesPanel.tsx`'s font/size/outline/margin rows to a new `fieldRowClass` compact-inline
pattern (28px-tall label+input pill, matching the artifact's `Teks` rows) — but it had removed
the old `inputClass` constant while four other call sites (`position.x`, `position.y`,
`transform.scale`, `transform.rotation`, `transform.opacity`) still referenced it, which is a
dangling-reference build break, not a style gap. Finished the port: those five fields now use
the same compact-row pattern.

While verifying, found and fixed a real overflow bug introduced by the in-flight conversion:
`Ukuran (px)` / `Lebar garis tepi` / `Margin (v)` were crammed 3-across in one `flex` row, and
`Skala (%)` / `Rotasi (deg)` / `Opasitas (%)` likewise — none of those label strings fit
alongside an input in a ~260px-wide sidebar column at 3-up, so the rendered row was visibly
broken (truncated/overlapping text, e.g. `Lebar garis tep` cut off mid-word, a stray floating
`p`). Fixed by stacking each group into one field per row (`flex-col`) instead of 3-per-row —
still a single-line label+input per field (the actual "compact inline" ask), just not forced
into insufficient width. Also dropped the redundant trailing unit `<span>` (`px`/`%`/`°`) on
fields whose i18n label already states the unit (`'Ukuran (px)'`, `'Margin (v)'`, `'X (%)'`,
`'Y (%)'`, `'Skala (%)'`, `'Opasitas (%)'`) — kept it only for `outline`, whose label
(`'Lebar garis tepi'`) has no unit hint. Verified by opening the `position` `<details>` section
(collapsed by default, per `propertiesSections.ts`'s `defaultOpen = ['cueProps', 'style']`) in a
one-off manual capture: rows now render as clean single lines, no truncation/overlap, in both
themes checked.

**Pixel-proof honesty note.** `editor_dark`/`editor_light` STYLING-ONLY and
properties-panel-column numbers are **unchanged** from Round 3 (18.48%/18.57%, 20.01%/18.23%) —
not because nothing changed, but because `scripts/fidelity-capture.mjs`'s default capture state
(no section expanded beyond `cueProps`/`style`'s own default, no scroll) never reaches the
`position` section (collapsed) or even the font/size/outline/margin rows (pushed below the
900px fold by the 14-name preset grid, which the artifact has no equivalent of). This is the
same "flat percentage, real change" situation Round 3 already logged for the tab regrouping;
confirmed by `git status` showing `editor_{dark,light}_app.png` byte-identical before/after this
round's edit. Making the automated capture open/scroll to prove it would require seeding
`localStorage`'s `subyourvid.propertiesSections` per-pair, which isn't done here (kept the
capture script's existing, already-paired behavior unchanged) — the fix was instead verified
manually (see above) rather than via the scored pipeline.

**Export dialog.** Widened the dialog shell from `max-w-lg` (512px) to `max-w-[40rem]` (640px),
matching both artifact mockups' box width exactly (`style="width: 100%; max-width: 640px"` in
`5f1e7960…html`). This also resolves `_diff.py`'s `EXPORT_MASK` comment, which already assumed a
640px-wide app box when it picked its chrome cutoffs (`x=399`/`x=1041`) — the mask was
pre-calibrated for this fix, not stale. Bumped the folder-path input and its Save button to
`h-8` (32px), matching the mockup's `height: 32px` destination row. First-ever numeric reading
for this surface (Round 2/3 only logged it qualitatively): `export_dark`/`export_light` FULL
10.99%/18.39%, STYLING-ONLY 20.35%/27.72% (62% masked). Does not hit the <5% target. Visually
confirmed via the sidebyside composite that the width/alignment fix itself is correct (same box
width, same left edge as the artifact, format-tab and layout-card chrome match); the residual is
real per-run content inside the scored region (project name/duration, real folder path, job
history rows — none of which the static mockup has) plus the already-documented intentional
feature supersets (VTT tab, Save-text-field vs. native browse, no square/resolution/encoder/
quality/estimate controls — no backend support for any of those exists). Forcing <5% here would
mean masking away the parts that are real app behavior, the same trade-off Round 2/3 already
made for the editor rather than fake it.

Gates: `cargo build`, `cargo clippy --all-targets -- -D warnings` (clean), `cargo test` (all
suites, 0 failed), `npm run types:check` (clean), `npm run check` (173 files formatted, 154
clean), `npm run test -- --run` (47 files / 442 tests), `npm run build` (clean), `npm run
test:regression`. No Rust source touched — `PropertiesPanel.tsx` and `ExportDialog.tsx` only.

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

## Export dialog (`8468db6c…` dark / `f3162bc2…` light)

| Artifact element | Where it lives in app | Status |
|---|---|---|
| Format segmented control | `ExportDialog.tsx` | done — app additionally has VTT (real capability beyond the mockup, not a bug) |
| Layout cards: 16:9 Lanskap, 9:16 Vertikal | `ExportDialog.tsx` | done (2 of 3) |
| **1:1 Persegi layout card** | — | **not built** — no backend support exists at all (`ExportKind`/`VideoKind` only has `Mp4Shorts`/`Mp4Landscape`, `src/services/export_video.rs` has no square mapping). Out of scope this round: would require a new export-pipeline layout, not a UI change. |
| Resolution dropdown | — | **not built** — no override exists; resolution is always source-derived |
| Frame rate dropdown | — | **not built** — same reason |
| Encoder dropdown + GPU badge | — | **not built** — no encoder choice exists in the backend |
| Quality/CRF slider | — | **not built** — no quality param exists in the backend |
| Burn-subtitle / avatar / separate-.srt toggles | — | **not built** — no corresponding backend flags |
| Size/time estimate line | — | **not built** — no estimator exists |
| Destination path + Save/Telusuri | `ExportDialog.tsx` folder field + Save | done, different control (text field vs. native browse dialog) — accepted as an equivalent, already-real mechanism; row height now 32px, matching the mockup (Round 4) |
| Dialog width (`max-w-lg` 512px vs. mockup's 640px) | `ExportDialog.tsx` | **fixed in Round 4** — `max-w-[40rem]` (640px), literal match |

This surface has the largest honest gap: the artifact's Export mockup depicts a much deeper export pipeline (encoder/quality/resolution control, size estimation, square aspect) than the app's backend currently implements. Per the manager's own stated fallback rule ("if a destination would require substantial new backend work, build the page shell + whatever existing data renders, and mark the gap explicitly"), none of these were faked with non-functional controls — doing so would ship dishonest, broken UI.

## Editor (`62683541…` dark / `285741f8…` light)

| Artifact element | Where it lives in app | Status |
|---|---|---|
| Top bar: breadcrumb, Pembicara/Transkripsi-ulang/Ekspor buttons | `EditorPage.tsx` toolbar | done, app toolbar additionally has undo/redo, auto-subtitle, keyboard-shortcut hint, language and theme switches — real shipped features beyond the static mockup, kept (not a bug) |
| Cue list (left panel) with per-speaker filter chips | left panel | present; literal filter-chip row not independently re-verified against a populated project (test project used for capture had no cues) |
| Timeline with per-speaker colored cue track | bottom timeline | done, structurally equivalent |
| **Properties panel: direct font/size/color/position/scale/rotation/opacity editing per cue** | app's right panel, `PropertiesPanel.tsx` | **structural gap closed in Round 3** (`feat/editor-percue`) — panel now groups as Gaya/Efek/Transform tabs with a Pembicara chip row, matching the mockup's tab/group structure; per-cue direct editing already worked functionally underneath (scope auto-defaults to the selected cue, `CueStyle` composes over base/speaker theme, proven by `ass.rs`'s `per_cue_override_gets_its_own_style` test). The scope strip is intentionally kept (see Round 3 section). **Inner control pixel-density fixed in Round 4** — font/size/outline/margin and position/scale/rotation/opacity now all render as single-line compact rows (matching the mockup's 28px label+input pills), including a real overflow bug fix (see Round 4 section). **Remaining gap:** `ColorField` (hex+alpha text inputs) vs. the mockup's icon-only color swatches, the 9-point alignment grid vs. the mockup's 3-way horizontal toggle, and a numeric opacity input vs. the mockup's slider are unchanged — kept as a deliberate superset (more precision than the mockup offers), a full control-type rebuild rather than a density fix, out of scope. |

## Tokens reference (`tokens.html`)

Not a real app surface (no "browse design tokens" page exists or is implied anywhere else in the app). `docs/DESIGN.md` already states the `--sy-*` custom properties as canonical and they're what `tailwind.config.js` maps onto — verified no stray hex was introduced by this round's new code (`DashboardShell.tsx`, `TemplatesPage.tsx`, `SpeakersPage.tsx`, `ModelsPage.tsx` all use `--sy-*`-backed Tailwind utilities only).

## Gates

- Side-by-side proof images: `docs/qa/fidelity-proof/{dashboard,export,editor}_{dark,light}_sidebyside.png` — committed.
- Both themes covered for every surface above.
- i18n: all new strings added to both `id.ts` and `en.ts`.
- `--sy-*` tokens only, no stray hex, in all new/changed components.
- Round 2: `cargo test` (34 passed), `cargo clippy --all-targets -- -D warnings` (clean),
  `npm run test -- --run` (47 files / 441 tests passed), `npm run types:check` (clean),
  `npm run check` (173 files formatted, 154 files lint/type clean), `npm run build` (clean),
  `npm run test:regression` (12/12 PASS against the existing packaged build — no Rust/TS
  source changed this round, only `scripts/fidelity-capture.mjs` and this doc).
