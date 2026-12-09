# UI regression checklist — QA gate t_7ce99109

Scope: shortcuts / i18n / theme / panel persistence / Chrome-first, over the UI cards
(shell, player, timeline, cue editor, style panel, i18n).

| | |
|---|---|
| Date | 2026-12-09 |
| Environment | Windows 10, **Chrome stable 158.0.8127.108** (headless, `puppeteer-core`), dev server `127.0.0.1:8000` (`npm run dev`) |
| Code under test | HEAD `a4b8a41` + dirty tree (export/transcribe cards landing concurrently during the run) |
| Probes | `docs/qa/probes/qa_shortcuts.mjs`, `docs/qa/probes/qa_sweep.mjs` (+ `qa_debug_*.mjs` diagnostics) |
| Suites | `npm run test` **105/105**, `npm run types:check` clean, `npm run check` 0 errors |
| Result | **68/69** shortcut checks, **29/32** sweep checks — 3 distinct defects filed (see bottom) |

---

## 1. Shortcut regression — full cheat-sheet walk

Cheat-sheet inventory: **30 entries / 6 groups / 39 key combos** (30 primary + 8 aliases + the
Backspace→Delete normalisation). Every entry opened from the sheet and exercised in editor context.

- [x] `?` (Shift+/) opens the cheat-sheet — `aria-label="Keyboard shortcuts"`
- [x] Cheat-sheet renders **all 30** shortcuts (`dl > div` = 30) and **all 6** groups (`h3` = 6)
- [x] Cheat-sheet shows alias keys (`Ctrl+Y`, `S`, `PageUp`, …) as `/` alternatives
- [x] Cheat-sheet has no raw i18n keys (`shortcut.*` / `keymap.group.*` absent)
- [x] Header **Shortcuts (?)** button opens it; `Esc` closes it
- [x] `Ctrl+K` opens Command palette; `Esc` closes it
- [x] `Ctrl+E` opens Export dialog (now `aria-label="Export"`); `Esc` closes it
- [x] `Ctrl+S` writes `localStorage['subyourvid.snapshot']` + "Snapshot saved" flash
- [x] `Ctrl+Shift+L` cycles theme mode (`light → dark → system`), class matches resolved mode, persists
- [x] `V` / `H` / `Z` switch select / pan / zoom tool (cursor classes verified)
- [x] `+` and alias `Ctrl+=` zoom in; `-` and alias `Ctrl+-` zoom out (content width measured)
- [x] `Home` → frame 0; `End` → last frame of the timeline (900-frame timeline → 899/900 readout)
- [x] `→` / `←` ±1 frame; `Shift+→` / `Shift+←` ±10 frames
- [x] `PageDown` / `PageUp` aliases = ±1 frame
- [x] `Space` plays and pauses the preview video
- [x] `L` shuttle forward (rate 2), `K` pauses shuttle (rate 1), `J` shuttles backward
- [x] Click selects a cue; `Alt+↓` / `Alt+↑` move selection next/previous
- [x] `I` sets cue in point to playhead (bar geometry left/width measured)
- [x] `O` sets cue out point to playhead
- [x] `[` / `]` move cue start / end to playhead
- [x] `Alt+[` / `Alt+]` aliases set in / out point
- [x] `Ctrl+Z` undo reverts `I`; undo stack settles back to the original cue count
- [x] `Ctrl+Shift+D` splits the selected cue; `S` alias splits too
- [x] `Delete` removes the selected cue; `Backspace` alias removes it too
- [x] `Ctrl+Y` and `Ctrl+Shift+Z` both redo
- [x] **Typing guard (the classic bug)** — with focus in the cue `<textarea>`, 32 keys fired
      (`Space J K L I O S D V H Z [ ] Delete Backspace arrows Home End PageUp PageDown ? + - Alt+↓
      Ctrl+E Ctrl+S Ctrl+K Ctrl+Shift+D Ctrl+Shift+L`): cue count, playhead, tool, theme and dialogs
      all unchanged; letters landed as text; trace captured in the probe output
- [x] Typing guard stepwise: `Backspace` edits the text (not swallowed by `cue.delete`), cue count
      unchanged; `Delete` at end of text is a native no-op and does not delete a cue
- [x] Typing guard in the numeric **Frame** input: no dialog opens, theme unchanged
- [x] No console errors / no `[i18n] missing key` warnings during the run
- [x] **CHECKED → FAILED: adjacent cue bars overlap at fit zoom** → filed as **t_c60ab5b4** (medium)

## 2. i18n visual sweep (ID + EN, every page)

- [x] `/dashboard` EN: no raw i18n keys rendered
- [x] `/dashboard` ID: no raw i18n keys, no English dictionary strings (detector = EN value shown
      where `id.ts` translates it differently)
- [x] `/editor` EN: no raw i18n keys rendered
- [x] `/editor` ID: no raw i18n keys rendered
- [x] Dashboard language toggle: button found, click changes rendered text, persists to
      `localStorage['subyourvid.locale']`, **survives reload**
- [x] Editor language toggle: click re-translates live (mock cue texts + all panel chrome)
- [x] No `[i18n] missing key` dev warnings across the whole sweep (the transient `export.stub`
      warning seen mid-run was an in-flight edit by the export card; gone on the final run)
- [x] **CHECKED → FAILED: 4 style-preset names stay English in ID mode** → filed as **t_0d33e56b** (low)
- [x] Out of scope (agreed with programmer): `Welcome.tsx` scaffold at `/` and `Error.tsx`

## 3. Theme — dark/light, contrast, persistence

- [x] `/dashboard` light: `html.dark` absent — 0 WCAG AA contrast offenders
- [x] `/dashboard` dark: `html.dark` set — 0 WCAG AA contrast offenders
- [x] `/editor` light: `html.dark` absent — 0 WCAG AA contrast offenders (white on `#e02d04` ≈ 4.6:1)
- [x] `/editor` dark: `html.dark` set, every panel (header, cue list, preview, timeline, properties)
      renders dark — **but** 2 contrast offenders
- [x] Theme persists after reload (`subyourvid.theme` = `dark`, class restored before first paint)
- [x] Theme button cycles `Dark → System` and persists the mode; label matches stored mode
- [x] `Ctrl+Shift+L` shortcut path also cycles and persists (checked in §1)
- [x] **CHECKED → FAILED: dark-theme accent buttons white on `#ff6b3d` = 2.83:1 (< 4.5:1)** → filed as **t_e70adf82** (medium)
- [x] Contrast method: every visible text node, translucent backgrounds composited up the ancestor
      chain, 4.5:1 for normal text / 3:1 for large text

## 4. Panel resize persistence

- [x] All three `role="separator"` handles present (cue list / preview / properties)
- [x] Dragging the cue-list handle changes the column width (260 → 320 px)
- [x] Dragging the properties handle changes the panel width (300 → 360 px)
- [x] Dragging the preview handle changes the preview height (320 → 380 px)
- [x] Sizes persisted to `localStorage['subyourvid.panels']` as JSON
- [x] Sizes restored after reload (320 / 380 / 360 measured again)
- [x] Out-of-range stored sizes clamp into the valid ranges (480 / 160 / 220)
- [x] Corrupt JSON in storage falls back to defaults (260 / 320 / 300) instead of crashing

## 5. Chrome-first

- [x] Every probe above ran on **Chrome stable 158.0.8127.108** (`C:\Program Files\Google\Chrome\Application\chrome.exe`)
- [x] Chromium-only API scan over `resources/js`, `lib`, `src`: no `showSaveFilePicker` /
      `showDirectoryPicker`, `requestVideoFrameCallback`, `OffscreenCanvas`, `navigator.gpu`,
      `scheduler.postTask`, `navigator.userAgentData`, View Transitions, `interesttarget`
- [x] APIs in use are standards-based: Pointer Events (`ResizeHandle`), `matchMedia`,
      `localStorage`, `Intl.*`, `<video>` — all ship outside Chromium too
- [x] No console errors attributable to Chrome-specific behaviour

---

## Bugs filed (same convention as card 17: one card per defect, bug-report format, assigned to programmer)

| Card | Severity | Defect |
|---|---|---|
| `t_c60ab5b4` | medium | Cue bars overlap at fit/low zoom → clicking selects the wrong cue |
| `t_e70adf82` | medium | Dark-theme accent buttons: white on `#ff6b3d` = 2.83:1 (WCAG AA fail) |
| `t_0d33e56b` | low | Style preset names (`Clean White`, `Bold Yellow`, `TikTok Pop`, `Soft Glow`) not localised |

## Evidence

- Checklist runs (re-run any time the dev server is up):
  - `node docs/qa/probes/qa_shortcuts.mjs` → **68 passed, 1 failed** (the overlap defect)
  - `node docs/qa/probes/qa_sweep.mjs` → **29 passed, 3 failed** (preset-name leak ×2, dark contrast)
- Diagnostics kept for repro: `qa_debug_dump.mjs`, `qa_debug_geom.mjs`, `qa_debug_typing.mjs`,
  `qa_debug_backspace.mjs`
- Screenshots (10): `C:\Users\paimon\AppData\Local\Temp\hermes-shots\qa-ui-regression\`
  — `dashboard-{en,id}`, `editor-{en,id}`, `editor-id-after-toggle`,
  `dashboard-id-after-reload`, `{dashboard,editor}-theme-{light,dark}`
- Suites: `npm run test` 105/105 · `npm run types:check` clean · `npm run check` 0 errors

## Notes / limitations

- Headless Chrome, 1600×1000 viewport; no GPU/video-decode path exercised beyond the sample clip.
- Screenshots are attached as evidence for human eyeballing; pass/fail above comes from the
  programmatic DOM/contrast/text scans in the probes.
- The export/transcribe cards were landing while this gate ran: one intermediate run saw vite
  500s and an `export.stub` missing-key warning from a half-saved edit. Both are clean on the
  final runs recorded above — not defects of this gate's scope.
- Server churn (other workers rebuilding the Rust binary) required retries; probes retry
  navigation 8× before failing.
