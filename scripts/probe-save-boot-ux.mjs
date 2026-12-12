// Probe screenshots for F-10/F-9/F-15 (docs/qa/ui-audit.md): a failed
// autosave now surfaces as a header mirror + toast (not just the cue-list
// chip), the cheat sheet carries the first-run hint's quick-start content,
// and a hung project fetch falls back to a retryable error after 15s instead
// of pulsing forever. Same setup as scripts/capture-baseline.mjs — requires
// Playwright and a running dev server with seeded project 78.
//
// Run:
//   npm run build                            (dev server serves public/build)
//   npm run dev                               (separate terminal)
//   node scripts/probe-save-boot-ux.mjs --project 78
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'baseline');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

async function withPage(browser, fn) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
        window.localStorage.setItem('subyourvid.theme', 'dark');
        window.localStorage.setItem('subyourvid.locale', 'en');
    });
    try {
        await fn(page);
    } finally {
        await page.close();
    }
}

const shot = async (page, name) => {
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file });
    saved.push(path.basename(file));
};

const browser = await chromium.launch();

// 1. F-10: a forced save failure shows the header dot/text error mirror and
// the retry toast, in addition to the existing cue-list chip.
await withPage(browser, async (page) => {
    await page.route(new RegExp(`/api/projects/${projectId}/subtitle$`), (route) => {
        if (route.request().method() === 'PUT') return route.fulfill({ status: 500, body: 'forced failure' });
        return route.continue();
    });
    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
    await page.locator('[data-cue-row]').first().dblclick();
    await page.keyboard.type(' edited');
    await page.locator('h1').click(); // blur the textarea, leaving the edit applied
    await page.locator('[data-save-toast]').waitFor({ state: 'visible', timeout: 10_000 });
    await sleep(200);
    await shot(page, 'editor-save-error-toast');
});

// 2. F-9: the cheat sheet now carries the quick-start section, so dismissing
// the first-run hint strip still leaves a way back to its content.
await withPage(browser, async (page) => {
    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
    await page.keyboard.press('Shift+?');
    await page.locator('[data-quickstart]').waitFor({ state: 'visible', timeout: 5_000 });
    await sleep(200);
    await shot(page, 'editor-cheatsheet-quickstart');
});

// 3. F-15: a project fetch that never responds falls back to a retryable
// error after the 15s boot timeout instead of pulsing forever.
await withPage(browser, async (page) => {
    await page.route(new RegExp(`/api/projects/${projectId}$`), () => new Promise(() => {}));
    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-boot-retry]').waitFor({ state: 'visible', timeout: 20_000 });
    await sleep(200);
    await shot(page, 'editor-boot-timeout');
});

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
