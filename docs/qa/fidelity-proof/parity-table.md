# Artifact fidelity — functional & visual parity table

Branch `feat/artifact-fidelity`. Method: literal DOM/class port from
`docs/design/artifact/*.html` (bundler exports), pixel-proof via
`scripts/fidelity-capture.mjs` → `docs/qa/fidelity-proof/*_sidebyside.png`.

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
| Destination path + Save/Telusuri | `ExportDialog.tsx` folder field + Save | done, different control (text field vs. native browse dialog) — accepted as an equivalent, already-real mechanism |

This surface has the largest honest gap: the artifact's Export mockup depicts a much deeper export pipeline (encoder/quality/resolution control, size estimation, square aspect) than the app's backend currently implements. Per the manager's own stated fallback rule ("if a destination would require substantial new backend work, build the page shell + whatever existing data renders, and mark the gap explicitly"), none of these were faked with non-functional controls — doing so would ship dishonest, broken UI.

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
- Both themes covered for every surface above.
- i18n: all new strings added to both `id.ts` and `en.ts`.
- `--sy-*` tokens only, no stray hex, in all new/changed components.
