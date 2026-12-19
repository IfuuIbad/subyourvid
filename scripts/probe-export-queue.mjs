// Evidence capture for the cross-project export history/queue panel on the dashboard.
// Needs a running dev server (:8000) with at least one project.
//
// Run:
//   npm run dev                              (separate terminal; leave running)
//   node scripts/probe-export-queue.mjs
//
// Output: docs/qa/features/export-queue-<theme>.png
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
if (!projects.length) throw new Error('need at least one dev project to probe the export queue panel');

// Queue a real video export so the panel has something to show beyond "No exports yet."
await fetch(`${BASE}/api/projects/${projects[0].id}/export-jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kinds: ['mp4_landscape'] }),
});

const browser = await chromium.launch();

for (const theme of THEMES) {
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await page.locator('[data-queue-open]').click();
        await sleep(300);
        await shot(page, 'export-queue', theme);
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/features/:`);
for (const name of saved) console.log(` - ${name}`);
