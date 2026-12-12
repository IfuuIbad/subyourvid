// Guided tour + welcome splash probe: drives the 8-step tour end-to-end
// (next through every step, finish, re-trigger, skip, keyboard arrows+Esc),
// the dashboard empty-state trigger, and the welcome splash (incl. its
// header-menu re-trigger), screenshotting each step. Requires Playwright
// (not a project dependency), a built frontend (the dev server serves
// prebuilt public/build), and a running dev server with a seeded project.
//
// Setup (one-time):
//   npm install -D playwright
//   npx playwright install chromium
//
// Run:
//   npm run build
//   npm run dev                         (separate terminal; leave running; serves on http://127.0.0.1:8000)
//   node scripts/probe-tour.mjs --project 78
//
// Output: docs/qa/baseline/tour/<name>.png
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const projectId = process.argv.includes('--project') ? process.argv[process.argv.indexOf('--project') + 1] : '78';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'baseline', 'tour');
fs.mkdirSync(OUT, { recursive: true });

const STEP_IDS = ['upload', 'autosubtitle', 'cues', 'speakers', 'edit', 'style', 'export', 'shortcuts'];
// This environment is sometimes under heavy load (long-running dev server +
// probes), so every wait below is generous rather than tight.
const WAIT_MS = 10_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const saved = [];

async function withPage(browser, { locale = 'id', theme = 'dark', welcomeSeen = true, tourSeen = true } = {}, fn) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(
        ({ locale, theme, welcomeSeen, tourSeen }) => {
            window.localStorage.setItem('subyourvid.locale', locale);
            window.localStorage.setItem('subyourvid.theme', theme);
            window.localStorage.setItem('subyourvid.welcomeSeen', welcomeSeen ? '1' : '0');
            window.localStorage.setItem('subyourvid.tourSeen', tourSeen ? '1' : '0');
        },
        { locale, theme, welcomeSeen, tourSeen },
    );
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

const waitForStep = (page, stepId, timeout = WAIT_MS) =>
    page.locator(`[data-tour-step="${stepId}"]`).waitFor({ state: 'visible', timeout });

// This VM is sometimes under enough load that a single injected key event
// goes astray in headless Chromium (confirmed: whenever the app does receive
// the keydown, it handles it correctly — see lib/tour.test.ts). Retry a few
// times rather than fail the whole probe on an input-delivery fluke.
async function pressUntil(page, key, checkPasses, attempts = 5) {
    for (let i = 0; i < attempts; i++) {
        await page.locator('body').press(key);
        try {
            await checkPasses(2_000);
            return;
        } catch (error) {
            if (i === attempts - 1) throw error;
        }
    }
}

const browser = await chromium.launch();

// Opens the tour the same way a user does: the header's shortcuts button,
// then CheatSheet's "Mulai tur"/"Start tour" button.
async function openTourFromCheatSheet(page) {
    await page.click('[data-tour="shortcuts"]');
    await page.click('[data-tour-start]');
    await page.locator('[data-tour-overlay]').waitFor({ state: 'visible', timeout: WAIT_MS });
}

// test: next through all 8 steps (via the Next button), finish, re-trigger
// from the cheat sheet, keyboard arrows + Esc, then skip.
async function testFullTourNextThroughAllThenFinishRetriggerKeyboardSkip() {
    await withPage(browser, { locale: 'id', tourSeen: false }, async (page) => {
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.locator('[data-cue-row]').first().waitFor({ state: 'visible', timeout: WAIT_MS });

        await openTourFromCheatSheet(page);
        for (let i = 0; i < STEP_IDS.length; i++) {
            await waitForStep(page, STEP_IDS[i]);
            await sleep(150);
            await shot(page, `step-${i + 1}-${STEP_IDS[i]}`);
            await page.click('[data-tour-next]'); // last click's label is "Selesai"/"Done" and finishes the tour
        }
        await page.locator('[data-tour-overlay]').waitFor({ state: 'detached', timeout: WAIT_MS });
        await shot(page, 'finished-closed');

        // Re-trigger: finishing must not prevent starting again.
        await openTourFromCheatSheet(page);
        await waitForStep(page, 'upload');
        await shot(page, 'retrigger-from-cheatsheet-upload');

        // Keyboard: ArrowRight advances, Escape closes (and remembers where it left off).
        await pressUntil(page, 'ArrowRight', (timeout) => waitForStep(page, 'autosubtitle', timeout));
        await shot(page, 'keyboard-arrowright-autosubtitle');
        await pressUntil(page, 'Escape', (timeout) =>
            page.locator('[data-tour-overlay]').waitFor({ state: 'detached', timeout }),
        );
        const resumeStep = await page.evaluate(() => window.localStorage.getItem('subyourvid.tourStep'));
        if (resumeStep !== '1') throw new Error(`expected Escape to save the resume step (got ${resumeStep})`);

        // Skip: dismisses immediately, from any step, and resets the resume point.
        await openTourFromCheatSheet(page); // re-trigger always restarts at step 1, clearing the resume point
        await waitForStep(page, 'upload');
        await page.click('[data-tour-skip]');
        await page.locator('[data-tour-overlay]').waitFor({ state: 'detached', timeout: WAIT_MS });
        await shot(page, 'after-skip-closed');
    });
}

// test: the dashboard empty state's own "Mulai tur" button, spotlighting the dropzone.
async function testDashboardEmptyStateRetrigger() {
    await withPage(browser, { locale: 'id' }, async (page) => {
        await page.route(`${BASE}/api/projects`, (route) => {
            if (route.request().method() === 'GET') return route.fulfill({ json: { projects: [] } });
            return route.continue();
        });
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await page.locator('[data-tour-start]').waitFor({ state: 'visible', timeout: WAIT_MS });
        await shot(page, 'dashboard-empty-state');

        await page.click('[data-tour-start]');
        await waitForStep(page, 'upload');
        await shot(page, 'dashboard-empty-tour-dropzone-spotlight');
    });
}

// test: welcome splash on first run, Esc to close, and re-trigger from the header menu.
async function testWelcomeSplash() {
    await withPage(browser, { locale: 'id', welcomeSeen: false }, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await page.locator('[data-welcome-splash]').waitFor({ state: 'visible', timeout: WAIT_MS });
        await sleep(200);
        await shot(page, 'welcome-splash-id');

        await pressUntil(page, 'Escape', (timeout) =>
            page.locator('[data-welcome-splash]').waitFor({ state: 'detached', timeout }),
        );

        await page.click('[data-header-menu]');
        await page.click('[data-welcome-show]');
        await page.locator('[data-welcome-splash]').waitFor({ state: 'visible', timeout: WAIT_MS });
        await shot(page, 'welcome-splash-retrigger-from-header-menu');
    });
}

// test: English copy renders for both the splash and the tour's first step (i18n evidence).
async function testEnglishLocale() {
    await withPage(browser, { locale: 'en', welcomeSeen: false, tourSeen: false }, async (page) => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await page.locator('[data-welcome-splash]').waitFor({ state: 'visible', timeout: WAIT_MS });
        await shot(page, 'welcome-splash-en');

        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
        await page.locator('[data-cue-row]').first().waitFor({ state: 'visible', timeout: WAIT_MS });
        await openTourFromCheatSheet(page);
        await waitForStep(page, 'upload');
        await shot(page, 'step-1-upload-en');
    });
}

await testFullTourNextThroughAllThenFinishRetriggerKeyboardSkip();
await testDashboardEmptyStateRetrigger();
await testWelcomeSplash();
await testEnglishLocale();

await browser.close();
console.log(`Saved ${saved.length} screenshots to docs/qa/baseline/tour/:`);
for (const name of saved) console.log(` - ${name}`);
