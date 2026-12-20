# Timeline dual-mode + lanes — manual interaction checklist

Scope: `feat/timeline-lanes-v2` — Mode A (`TimelinePanel.tsx`, unchanged) / Mode B
(`TimelineLanes.tsx`, new 4-lane layout) + video filmstrip + audio waveform.

| | |
|---|---|
| Date | 2026-12-20 |
| Code under test | `feat/timeline-lanes-v2` |
| Automated gates | `cargo fmt`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, `npm run types:check`, `npm run check`, `npm run test -- --run` (451/451), `npm run build` — all green (see commit) |

## Mode A — regression (must be byte-identical behavior)

- [x] `laneLayout`/`laneRect` pure-function tests unchanged and green (`TimelinePanel.test.tsx`, untouched)
- [x] Only addition to `TimelinePanel.tsx` is the header's `TimelineModeToggle` — no pointer/drag/trim/snap logic touched
- [ ] Live click-through: drag cue, trim cue edge, drag-to-reassign speaker row, snap toggle, frame grid toggle, zoom slider, right-click menu (insert before/after/duplicate/delete/insert-at-playhead) — not run live this round (no interactive browser session in this pass); structurally this file's only diff is the header, so behavior is expected unchanged.

## Mode B — new

- [ ] Toggle switches `TimelinePanel` ⇄ `TimelineLanes` without losing selection/zoom/snap/frameGrid state (props are shared 1:1)
- [ ] Subtitle lane: cue bars render, overlapping cues stack via `laneLayout` (same rule as Mode A)
- [ ] Subtitle lane: drag cue body moves it (snap honored, Shift = free), drag edge trims it, both commit on pointer-up
- [ ] Subtitle lane: right-click cue → insert before/after/duplicate/delete; right-click empty area → insert at playhead
- [ ] Pembicara lane: colored bands track each cue's speaker color, update live while dragging in the Subtitle lane
- [ ] Video lane: EDL segment bars still trim/reorder (ported from Mode A's old video-track row)
- [ ] Video lane: filmstrip thumbnails appear for the visible scroll range; placeholder (loading label) shown before `GET /api/projects/{id}/filmstrip` resolves; a missing/broken frame degrades to the placeholder tile, not a broken-image icon
- [ ] Audio lane: waveform canvas renders peaks for the visible scroll range only; played portion (before playhead) uses `--waveform-active`, rest uses `--waveform`
- [ ] Zoom/pan/scroll keep ruler, lanes and playhead aligned (shared `pxPerSecond`)
- [ ] Both themes (dark/light): lane borders, cue bars, waveform colors all read from `--sy-*` tokens — no stray hex (confirmed by code review; see `docs/DESIGN.md`)

## i18n

- [x] `timeline.mode.*`, `timeline.lane.*` keys added to both `en.ts` and `id.ts`; `i18n.test.ts`'s key-parity/placeholder-parity tests pass

## Perf guardrails (code-level, not load-tested)

- [x] Filmstrip: backend caps frame count at 120 (`MAX_FRAMES`) regardless of video length; frontend only fetches `<img>` for the visible index range ± 2 buffer
- [x] Waveform: backend streams ffmpeg's PCM stdout and buckets on the fly (never buffers the full decoded track), capped at 4000 peaks (`MAX_PEAKS`); frontend canvas is sized to the viewport and redrawn only for the visible pixel range, not the full timeline width
- [x] Cache invalidation: filmstrip via a `source.stamp` file (video mtime), waveform via the cache file's own mtime vs. the video's

## Known gap

No dedicated "Editor — lanes" mockup exists in the design artifact to prove Mode B's
layout against pixel-for-pixel (see `docs/qa/fidelity-proof/parity-table.md`) — the toggle
and the 4-lane structure are new design work built from the existing token set, not a
literal port.
