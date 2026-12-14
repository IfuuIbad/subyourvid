// Evidence capture for the UI modernization pass (docs/qa/design/ui-modernization-mockup.html):
// Dashboard, export dialog, and the timeline+preview editor chrome, both themes.
// Needs a running dev server (:8000) with a seeded project (default --project 78).
//
// Run:
//   npm run dev                       (separate terminal; leave running)
//   node scripts/probe-ui-refresh.mjs --project 78
//
// Output: docs/qa/ui-refresh/<surface>-<theme>.png
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'ui-refresh');
fs.mkdirSync(OUT, { recursive: true });
const THEMES = ['dark', 'light'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

async function withPage(browser, theme, fn) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript((t) => {
        window.localStorage.setItem('subyourvid.theme', t);
        window.localStorage.setItem('subyourvid.locale', 'id');
        window.localStorage.setItem('subyourvid.welcomeSeen', '1');
    }, theme);
    try {
        await fn(page);
    } finally {
        await page.close();
    }
}

const shot = async (page, name, theme) => {
    const file = path.join(OUT, `${name}-${theme}.png`);
    await page.screenshot({ path: file });
    saved.push(path.basename(file));
};

const browser = await chromium.launch();

for (const theme of THEMES) {
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await sleep(300);
        await shot(page, 'dashboard', theme);
    });

    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueRow = page.locator('[data-cue-row]').first();
        await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
        await sleep(200);
        await shot(page, 'editor-chrome', theme);

        await page.keyboard.down('Control');
        await page.keyboard.press('KeyE');
        await page.keyboard.up('Control');
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(300);
        await shot(page, 'export-dialog', theme);
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/ui-refresh/:`);
for (const name of saved) console.log(` - ${name}`);
