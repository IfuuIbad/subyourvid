// Probe screenshots for the F-2/F-16 lane-split fix: overlapping same-speaker
// cue bars now stack into independently clickable lanes instead of sharing
// one rect. Same setup as scripts/capture-baseline.mjs — requires Playwright
// and a running dev server with seeded project 78 (cue 1 has a speaker).
//
// Run:
//   npm run dev                              (separate terminal)
//   node scripts/probe-cue-lanes.mjs --project 78
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'baseline');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

const shot = async (page, name) => {
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file });
    saved.push(path.basename(file));
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
    window.localStorage.setItem('subyourvid.theme', 'dark');
    window.localStorage.setItem('subyourvid.locale', 'en');
});

await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
await page.locator('[data-cue-bar="1"]').waitFor({ state: 'visible', timeout: 15_000 });

const barIdsBefore = await page.locator('[data-cue-bar]').evaluateAll((els) => els.map((el) => el.dataset.cueBar));

// Duplicate cue 1 via its right-click menu — the copy lands on the
// "unassigned" row with the same start/end as the original.
await page.click('[data-cue-bar="1"]', { button: 'right' });
await page.getByRole('menuitem', { name: 'Duplicate cue' }).click();
await sleep(200);

const barIdsAfter = await page.locator('[data-cue-bar]').evaluateAll((els) => els.map((el) => el.dataset.cueBar));
const newId = barIdsAfter.find((id) => !barIdsBefore.includes(id));
if (!newId) throw new Error('duplicate did not create a new cue bar');

// Drag the duplicate straight up onto cue 1's speaker row, same X throughout,
// so it lands as a full-overlap same-speaker cue — exactly the F-2 scenario.
const dupBar = page.locator(`[data-cue-bar="${newId}"]`);
const dupBox = await dupBar.boundingBox();
const targetRow = page.locator('[data-speaker-track="speaker-1"]');
const targetBox = await targetRow.boundingBox();
const x = dupBox.x + dupBox.width / 2;
await page.mouse.move(x, dupBox.y + dupBox.height / 2);
await page.mouse.down();
await page.mouse.move(x, targetBox.y + targetBox.height / 2, { steps: 10 });
await page.mouse.up();
await sleep(200);

await shot(page, 'editor-timeline-lanes-fit');

// Zoom in and confirm both stacked bars are still independently visible/clickable.
// A plain `el.value =` is invisible to React's controlled-input tracking, so
// use the native setter it overrides (the standard workaround for scripting
// a controlled <input>) before dispatching 'input'.
await page.locator('input[type="range"]').evaluate((el) => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, '300');
    el.dispatchEvent(new Event('input', { bubbles: true }));
});
await sleep(200);
await shot(page, 'editor-timeline-lanes-zoomed');

// Click the lower lane directly — if lanes work, this selects the duplicate,
// not cue 1 underneath it.
const lowerBar = page.locator(`[data-cue-bar="${newId}"]`);
await lowerBar.click({ position: { x: 5, y: 5 } });
await sleep(200);
const selectedId = await page.locator('[data-cue-bar].border-accent').first().getAttribute('data-cue-bar');
console.log(`Clicked lower lane (cue ${newId}); selected cue is ${selectedId}`);

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
