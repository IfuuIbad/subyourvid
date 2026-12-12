# QA docs & tooling

## Playwright (UI probes / baseline captures)

Dev-only tooling for UI screenshots and manual UX probes. Not used by the app at runtime.

Setup (one-time):

```
npm install -D playwright
npx playwright install chromium
```

Scripts:

- `scripts/capture-baseline.mjs` — screenshots every main surface in both themes into `docs/qa/baseline/`. Needs a running dev server (`:8000`) with a seeded project (default `--project 78`). Re-run after UI changes to refresh the baseline set used by `docs/qa/ui-audit.md`.
- `scripts/probe-cue-context-menu.mjs` — manual UX probe of the cue right-click context menu (cue list + timeline bar + empty track). Run-steps in the file header. Output: `probe-*.png` in the repo root.

## Docs

- `core-flow.md` — end-to-end happy path walkthrough.
- `ui-regression.md` — earlier UI regression gate findings (2026-12-09).
- `ui-audit.md` — Stage-1 prioritized UI/UX audit (findings only, no fixes).
- `probes/` — automated sweep probes (`qa_sweep.mjs`).
