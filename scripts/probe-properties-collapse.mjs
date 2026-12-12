// Probe screenshots for the Properties panel collapsible sections (F-3),
// dot-grid alignment picker (F-4), alpha swatch preview (F-17), and the
// global focus-visible ring (F-24). Same setup as scripts/capture-baseline.mjs:
// requires Playwright and a running dev server with a seeded project.
//
// Run:
//   npm run dev                                   (separate terminal)
//   node scripts/probe-properties-collapse.mjs --project 78
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'baseline');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

const shot = async (target, name) => {
    const file = path.join(OUT, `${name}.png`);
    await target.screenshot({ path: file });
    saved.push(path.basename(file));
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
    window.localStorage.setItem('subyourvid.theme', 'dark');
});

await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });

// 1. Select cue 1: default collapse state is Cue Props + Style open, the rest
// (Templates/Colors/Align/Transitions/Effects) collapsed.
const cueRow = page.locator('[data-cue-row="1"]');
await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
await cueRow.click();
const panel = page.locator('[data-section="align"]').locator('..').locator('..');
await page.locator('[data-section="style"][open]').waitFor({ state: 'attached', timeout: 5_000 });
await sleep(200);
await shot(panel, 'editor-properties-collapsed-default');

// 2. Expand Align + Colors, collapse Style: state persists across reload.
// Native .click() on <summary> toggles its <details> per spec; dispatching it
// directly in-page sidesteps Playwright's actionability/stability checks,
// which this app's periodic save-status re-renders keep failing.
for (const id of ['align', 'colors', 'style']) {
    await page.locator(`[data-section="${id}"] summary`).evaluate((el) => el.click());
    await sleep(150);
}
await shot(panel, 'editor-properties-expanded');

await page.reload({ waitUntil: 'networkidle' });
await cueRow.click();
await page.locator('[data-section="align"][open]').waitFor({ state: 'attached', timeout: 5_000 });
await sleep(200);
await shot(panel, 'editor-properties-collapse-persisted');

// 3. Alignment grid close-up: dot icons instead of bare \an digits.
await shot(page.locator('[data-alignment-picker]'), 'editor-properties-alignment-grid');

// 4. Alpha swatch close-up: checkerboard-composited preview next to the color input.
await shot(page.locator('[data-alpha-preview]').first(), 'editor-properties-alpha-swatch');

// 5. Keyboard focus: tab onto a raw <select> (font family) and confirm the
// global focus-visible ring renders without btnBase.
await page.locator('[data-section="style"] summary').evaluate((el) => el.click());
await page.keyboard.press('Tab');
await sleep(100);
await shot(panel, 'editor-properties-focus-ring');

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
