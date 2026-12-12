// Stage-1 UI/UX baseline: screenshots every main surface in both themes for
// the audit in docs/qa/ui-audit.md. Requires Playwright (not a project
// dependency) and a running dev server with a seeded project.
//
// Setup (one-time):
//   npm install -D playwright
//   npx playwright install chromium
//
// Run:
//   npm run dev                       (separate terminal; leave running; serves on http://127.0.0.1:8000)
//   node scripts/capture-baseline.mjs --project 78
//
// Output: docs/qa/baseline/<surface>-<state>-<theme>.png
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'baseline');
fs.mkdirSync(OUT, { recursive: true });
const THEMES = ['dark', 'light'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

async function withPage(browser, theme, fn) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript((t) => {
        window.localStorage.setItem('subyourvid.theme', t);
        window.localStorage.setItem('subyourvid.locale', 'en');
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
    // 1. Dashboard — empty state (mocked).
    await withPage(browser, theme, async (page) => {
        await page.route(`${BASE}/api/projects`, (route) => {
            if (route.request().method() === 'GET') return route.fulfill({ json: { projects: [] } });
            return route.continue();
        });
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await sleep(300);
        await shot(page, 'dashboard-empty', theme);
    });

    // 2. Dashboard — with projects.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await sleep(300);
        await shot(page, 'dashboard-withprojects', theme);
    });

    // 3. Editor — default view.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueRow = page.locator('[data-cue-row]').first();
        await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
        await shot(page, 'editor-default', theme);

        // 4. Timeline zoomed in.
        await page.keyboard.press('+');
        await page.keyboard.press('+');
        await page.keyboard.press('+');
        await sleep(200);
        await shot(page, 'editor-timeline-zoomed-in', theme);

        // 5. Timeline zoomed out.
        for (let i = 0; i < 6; i++) await page.keyboard.press('-');
        await sleep(200);
        await shot(page, 'editor-timeline-zoomed-out', theme);
    });

    // 6. Cue selected (properties panel + placement picker).
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueRow = page.locator('[data-cue-row]').first();
        await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
        await cueRow.click();
        await page.locator('[data-placement-picker]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(200);
        await shot(page, 'editor-cue-selected-placement', theme);

        // 6b. Style/preset panel (scrolled to preset chips).
        const presetChip = page.locator('[data-preset]').first();
        await presetChip.waitFor({ state: 'visible', timeout: 5_000 });
        await presetChip.scrollIntoViewIfNeeded();
        await sleep(200);
        await shot(page, 'editor-style-preset-panel', theme);
    });

    // 7. Speakers dialog.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.locator('[data-speakers-open]').waitFor({ state: 'visible', timeout: 15_000 });
        await page.click('[data-speakers-open]');
        await page.locator('[data-detect-mode="manual"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(200);
        await shot(page, 'editor-speakers-dialog', theme);
    });

    // 8. Templates section (style/preset panel is above it in the same column).
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const templateExport = page.locator('[data-template-export]').first();
        await templateExport.waitFor({ state: 'visible', timeout: 15_000 });
        await templateExport.scrollIntoViewIfNeeded();
        await sleep(200);
        await shot(page, 'editor-templates-section', theme);
    });

    // 9. Transcribe dialog — idle (model picker).
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.getByRole('button', { name: 'Auto-subtitle' }).click();
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(300);
        await shot(page, 'editor-transcribe-idle', theme);
    });

    // 10. Transcribe dialog — running progress (mocked status).
    await withPage(browser, theme, async (page) => {
        await page.route(new RegExp(`/api/projects/${projectId}/transcribe$`), (route) => {
            if (route.request().method() === 'GET') {
                return route.fulfill({ json: { state: 'running', progress: 37, model: 'small', language: 'en' } });
            }
            return route.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.getByRole('button', { name: 'Auto-subtitle' }).click();
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(500);
        await shot(page, 'editor-transcribe-progress', theme);
    });

    // 11. Export dialog.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueRow = page.locator('[data-cue-row]').first();
        await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
        await page.keyboard.down('Control');
        await page.keyboard.press('KeyE');
        await page.keyboard.up('Control');
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(300);
        await shot(page, 'editor-export-dialog', theme);
    });

    // 12. Context menu — cue list row.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueRow = page.locator('[data-cue-row]').first();
        await cueRow.waitFor({ state: 'visible', timeout: 15_000 });
        await cueRow.click({ button: 'right' });
        await page.locator('[role="menu"]').waitFor({ state: 'visible', timeout: 5_000 });
        await shot(page, 'editor-context-menu-list', theme);
    });

    // 13. Context menu — timeline cue bar.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const cueBar = page.locator('[data-cue-bar]').first();
        await cueBar.waitFor({ state: 'visible', timeout: 15_000 });
        await cueBar.click({ button: 'right' });
        await page.locator('[role="menu"]').waitFor({ state: 'visible', timeout: 5_000 });
        await shot(page, 'editor-context-menu-timeline', theme);
    });

    // 14. Subtitle import preview dialog.
    await withPage(browser, theme, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        const fileInput = page.locator('[data-template-import]');
        await fileInput.waitFor({ state: 'attached', timeout: 15_000 });
        const srtPath = path.join(os.tmpdir(), 'syv-qa-baseline-import.srt');
        fs.writeFileSync(
            srtPath,
            '1\n00:00:00,000 --> 00:00:01,000\nBaseline import preview line.\n\n2\n00:00:01,500 --> 00:00:02,500\nSecond line.\n',
        );
        await fileInput.setInputFiles(srtPath);
        await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5_000 });
        await sleep(300);
        await shot(page, 'editor-import-preview', theme);
        fs.rmSync(srtPath, { force: true });
    });
}

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/:`);
for (const name of saved) console.log(` - ${name}`);
