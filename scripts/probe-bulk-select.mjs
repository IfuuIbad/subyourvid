// Evidence capture for the bulk-select + delete/export feature (Dashboard). Needs a running
// dev server (:8000) with several projects so selection is meaningful.
//
// Run:
//   npm run dev                              (separate terminal; leave running)
//   node scripts/probe-bulk-select.mjs
//
// Output: docs/qa/features/bulk-select-<theme>.png, bulk-select-confirm-<theme>.png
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
        await page.getByRole('button', { name: 'Pilih', exact: true }).click();
        const checkboxes = page.locator('input[type="checkbox"]');
        await checkboxes.nth(0).check();
        await checkboxes.nth(1).check();
        await checkboxes.nth(2).check();
        await sleep(200);
        await shot(page, 'bulk-select', theme);

        await page.getByRole('button', { name: 'Hapus' }).click();
        await sleep(200);
        await shot(page, 'bulk-select-confirm', theme);
        await page.getByRole('button', { name: 'Batal' }).last().click();
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/features/:`);
for (const name of saved) console.log(` - ${name}`);
