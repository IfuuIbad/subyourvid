// Evidence capture for the cross-project speaker library: a save-to-library button per
// speaker row, and a choose-from-library picker in the editor's Speakers dialog. Needs a
// running dev server (:8000) with at least one project.
//
// Run:
//   npm run dev                              (separate terminal; leave running)
//   node scripts/probe-speaker-library.mjs
//
// Output: docs/qa/features/speaker-library-save-<theme>.png, speaker-library-pick-<theme>.png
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
if (!projects.length) throw new Error('need at least one dev project to probe the editor Speakers dialog');
const projectId = projects[0].id;

// Seed at least one library speaker so the choose-from-library picker renders.
await fetch(`${BASE}/api/speaker-library`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Narator Utama', color: '#f59e0b' }),
});

const browser = await chromium.launch();

for (const theme of THEMES) {
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.locator('[data-speakers-open]').click();
        await page.waitForSelector('[data-speakers-dialog]');
        await sleep(200);
        await shot(page, 'speaker-library-save', theme);

        const picker = page.locator('[data-speaker-library-select]');
        await picker.waitFor();
        await picker.scrollIntoViewIfNeeded();
        await sleep(200);
        await shot(page, 'speaker-library-pick', theme);
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/features/:`);
for (const name of saved) console.log(` - ${name}`);
