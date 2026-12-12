// Probe screenshots for the speaker-style UX surfacing (speaker.theme scope
// button + context banner + SpeakersDialog "Gaya" jump). Same setup as
// scripts/capture-baseline.mjs: requires Playwright and a running dev server
// with a seeded project whose cues already carry a speaker (project 78 has
// cue 1 -> Speaker A out of the box).
//
// Run:
//   npm run dev                              (separate terminal)
//   node scripts/probe-speaker-style.mjs --project 78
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
    window.localStorage.setItem('subyourvid.locale', 'id');
});

await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });

// 1. Cue 1 (speaker-assigned) selected, cue scope still active: scope row
// shows all three options, "Pembicara ini" enabled, banner says "cue ini".
const cueRow = page.locator('[data-cue-row="1"]');
await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
await cueRow.click();
await page.locator('[data-scope="speaker"]').waitFor({ state: 'visible', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-speaker-scope-button');

// 2. Click "Pembicara ini": scope switches, banner shows the speaker's color
// dot + name.
await page.click('[data-scope="speaker"]');
await sleep(200);
await shot(page, 'editor-speaker-scope-banner');

// 3. Speakers dialog: the new "Gaya" button sits per speaker row.
await page.click('[data-speakers-open]');
await page.locator('[data-speaker-style="1"]').waitFor({ state: 'visible', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-speakers-dialog-gaya-button');

// 4. Clicking "Gaya" for Speaker B jumps straight to the style panel in
// speaker scope, closing the dialog.
await page.click('[data-speaker-style="2"]');
await page.locator('[data-scope-banner]').waitFor({ state: 'visible', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-speaker-scope-from-dialog');

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
