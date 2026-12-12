// Probe screenshots for F-1: the Ctrl+K command palette now has a real,
// wired command list instead of a stub. Same setup as
// scripts/capture-baseline.mjs — requires Playwright and a running dev
// server with seeded project 78.
//
// Run:
//   npm run dev                              (separate terminal)
//   node scripts/probe-command-palette.mjs --project 78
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
    // English locale: the filter text below ("tem", "short") matches the English command labels.
    window.localStorage.setItem('subyourvid.locale', 'en');
});

await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });

// 1. Ctrl+K opens the palette with the full command list (recent-first, empty query).
await page.keyboard.press('Control+k');
await page.locator('[data-palette-input]').waitFor({ state: 'visible', timeout: 10_000 });
await sleep(200);
await shot(page, 'editor-command-palette-open');

// 2. Typing filters the list down (fuzzy match on "Template").
await page.keyboard.type('tem');
await page.locator('[data-palette-command="templates"]').waitFor({ state: 'visible', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-command-palette-filtered');

// 3. Clear and re-filter to the shortcuts command, then run it end-to-end
// with Enter: the palette closes and the real cheat sheet dialog opens.
await page.fill('[data-palette-input]', 'short');
await page.locator('[data-palette-command="shortcuts"]').waitFor({ state: 'visible', timeout: 5_000 });
await page.keyboard.press('Enter');
await page.locator('[data-palette-input]').waitFor({ state: 'detached', timeout: 5_000 });
await sleep(200);
await shot(page, 'editor-command-palette-ran-shortcuts');

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
