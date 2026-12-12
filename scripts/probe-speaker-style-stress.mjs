// Probe screenshot for SpeakersDialog at the 8-speaker cap (F-6/F-7 fix:
// preset-preview chips replacing the plain theme <select>, two-line row
// layout instead of one packed flex-wrap line). Same setup as
// scripts/capture-baseline.mjs: requires Playwright and a running dev server
// with a seeded project.
//
// Run:
//   npm run dev                                     (separate terminal)
//   node scripts/probe-speaker-style-stress.mjs --project 78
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

await page.click('[data-speakers-open]');
await page.locator('[data-speakers-dialog]').waitFor({ state: 'visible', timeout: 15_000 });

// Grow from the seeded 2 speakers to the 8-speaker cap.
for (let i = 0; i < 6; i++) {
    await page.click('[data-speakers-add]');
}
await page.locator('[data-speaker-row="8"]').waitFor({ state: 'visible', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-speakers-dialog-8-stress');

// Give a couple of rows long realistic names - the uneven-wrap trigger from F-7.
await page.fill('[data-speaker-name="3"]', 'Pembicara Tamu Istimewa');
await page.fill('[data-speaker-name="6"]', 'Narasumber Kedua Belas');
await sleep(200);
await shot(page, 'editor-speakers-dialog-8-stress-long-names');

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
