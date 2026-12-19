// Evidence capture for the dashboard search feature (title + transcript text). Needs a
// running dev server (:8000) with at least one project.
//
// Run:
//   npm run dev                              (separate terminal; leave running)
//   node scripts/probe-transcript-search.mjs
//
// Output: docs/qa/features/search-results-<theme>.png, search-no-results-<theme>.png
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'features');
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
        const search = page.getByLabel('Cari', { exact: true });
        await search.fill('e');
        await sleep(500);
        await shot(page, 'search-results', theme);

        await search.fill('zzzzz-no-such-project-or-transcript');
        await sleep(500);
        await shot(page, 'search-no-results', theme);
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/features/:`);
for (const name of saved) console.log(` - ${name}`);
