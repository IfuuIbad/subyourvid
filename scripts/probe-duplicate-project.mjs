// Evidence capture for the per-project "Duplicate" action on the dashboard card. Needs a
// running dev server (:8000) with at least one project.
//
// Run:
//   npm run dev                              (separate terminal; leave running)
//   node scripts/probe-duplicate-project.mjs
//
// Output: docs/qa/features/duplicate-hover-<theme>.png, duplicate-done-<theme>.png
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

const res = await fetch(`${BASE}/api/projects`);
const { projects } = await res.json();
if (!projects.length) throw new Error('need at least one dev project to probe the duplicate action');

const browser = await chromium.launch();

for (const theme of THEMES) {
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        const button = page.locator('[data-duplicate-project]').first();
        await button.hover();
        await sleep(200);
        await shot(page, 'duplicate-hover', theme);

        await button.click();
        await page.waitForSelector('text=/Berhasil membuat/');
        await sleep(200);
        await shot(page, 'duplicate-done', theme);
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/features/:`);
for (const name of saved) console.log(` - ${name}`);
