// Manual UX probe: screenshots the cue right-click context menu in the cue
// list and on the timeline bar. Not a test — nothing asserts here, it just
// captures what a reviewer would see. Requires Playwright (not a project
// dependency) and a running dev server with at least one cue in the project.
//
// Setup (one-time):
//   npm install -D playwright
//   npx playwright install chromium
//
// Run:
//   npm run dev                       (separate terminal; leave running — serves on APP_URL, default http://localhost:8000)
//   node scripts/probe-cue-context-menu.mjs --url "http://localhost:8000/editor?project=1"
//
// Output: probe-list-menu.png, probe-timeline-menu.png, probe-timeline-empty-menu.png
// in the repo root.

import { chromium } from 'playwright';

const url = process.argv.includes('--url')
    ? process.argv[process.argv.indexOf('--url') + 1]
    : 'http://localhost:8000/editor?project=1';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto(url);

const cueRow = page.locator('[data-cue-row]').first();
await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
await cueRow.click({ button: 'right' });
await page.locator('[role="menu"]').waitFor({ state: 'visible' });
await page.screenshot({ path: 'probe-list-menu.png' });
await page.keyboard.press('Escape');

const cueBar = page.locator('[data-cue-bar]').first();
await cueBar.click({ button: 'right' });
await page.locator('[role="menu"]').waitFor({ state: 'visible' });
await page.screenshot({ path: 'probe-timeline-menu.png' });
await page.keyboard.press('Escape');

// Empty timeline area: right-click to the right of the last cue bar.
const track = page.locator('[data-speaker-track]').first();
const box = await track.boundingBox();
if (box) {
    await page.mouse.click(box.x + box.width - 10, box.y + box.height / 2, { button: 'right' });
    await page.locator('[role="menu"]').waitFor({ state: 'visible' });
    await page.screenshot({ path: 'probe-timeline-empty-menu.png' });
}

await browser.close();
