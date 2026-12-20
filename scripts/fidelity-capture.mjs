// One-off pixel-fidelity proof capture for feat/artifact-fidelity: screenshots
// the live app next to the literal artifact HTML it was ported from, then
// composites them side by side under docs/qa/fidelity-proof/. Not part of the
// product; run manually with `node scripts/fidelity-capture.mjs`.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const OUT = path.join(ROOT, 'docs/qa/fidelity-proof');
const ARTIFACT_DIR = path.join(ROOT, 'docs/design/artifact');
const APP_BASE = process.env.FIDELITY_APP_BASE ?? 'http://localhost:8000';
// Override which project the editor/export pairs point at (default: 27, the
// shared dev-DB project earlier rounds seeded). A throwaway capture server
// (scripts/fidelity-round.mjs) has its own fresh DB with a different id.
const PROJECT_ID = process.env.FIDELITY_PROJECT ?? '27';
const VIEWPORT = { width: 1440, height: 900 };

fs.mkdirSync(OUT, { recursive: true });

async function screenshotArtifact(browser, file, outPath, { fullPage = true } = {}) {
    const page = await browser.newPage({ viewport: VIEWPORT });
    await page.goto(pathToFileURL(path.join(ARTIFACT_DIR, file)).href, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.getElementById('__bundler_placeholder'), { timeout: 15_000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: outPath, fullPage });
    await page.close();
}

async function screenshotApp(
    browser,
    url,
    theme,
    outPath,
    { fullPage = true, click, waitForDialog = true, selectCue, clickTab } = {},
) {
    const page = await browser.newPage({ viewport: VIEWPORT });
    await page.addInitScript((t) => {
        window.localStorage.setItem('subyourvid.locale', 'id');
        window.localStorage.setItem('subyourvid.theme', t);
        window.localStorage.setItem('subyourvid.welcomeSeen', '1');
        window.localStorage.setItem('subyourvid.tourSeen', '1');
        window.localStorage.setItem('subyourvid.hintDismissed', '1');
    }, theme);
    await page.goto(APP_BASE + url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    if (selectCue) {
        await page.click('[data-cue-row]');
        await page.waitForTimeout(200);
    }
    if (click) {
        await page.click(click);
        if (waitForDialog) await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 10_000 });
        await page.waitForTimeout(300);
    }
    if (clickTab) {
        await page.click(`[role="dialog"] button:has-text("${clickTab}")`);
        await page.waitForTimeout(200);
    }
    await page.screenshot({ path: outPath, fullPage });
    await page.close();
}

async function composeSideBySide(browser, leftPath, rightPath, outPath, label) {
    const page = await browser.newPage();
    const composeHtmlPath = outPath.replace(/\.png$/, '.compose.html');
    fs.writeFileSync(
        composeHtmlPath,
        `<!doctype html><html><head><style>
        body { margin: 0; background: #111; font-family: sans-serif; }
        .row { display: flex; align-items: flex-start; }
        figure { margin: 0; flex: 1; min-width: 0; }
        figcaption { color: #eee; font-size: 14px; padding: 6px 10px; }
        img { width: 100%; display: block; border-top: 2px solid #444; }
    </style></head><body>
        <div class="row">
            <figure><figcaption>artifact — ${label}</figcaption><img src="${path.basename(leftPath)}"></figure>
            <figure><figcaption>app — ${label}</figcaption><img src="${path.basename(rightPath)}"></figure>
        </div>
    </body></html>`,
    );
    await page.goto(pathToFileURL(composeHtmlPath).href, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: outPath, fullPage: true });
    await page.close();
    fs.unlinkSync(composeHtmlPath);
}

async function main() {
    const browser = await chromium.launch();

    const pairs = [
        {
            name: 'dashboard_dark',
            artifact: '66a1bbf7-e498-4773-9478-90464706f5ab.html',
            appUrl: '/dashboard',
            theme: 'dark',
            fullPage: false,
        },
        {
            name: 'dashboard_light',
            artifact: 'f3162bc2-10e2-4aa6-bc6b-7b3b9b8b8148.html',
            appUrl: '/dashboard',
            theme: 'light',
            fullPage: false,
        },
        {
            name: 'export_dark',
            artifact: '8468db6c-c053-4d64-9461-b52fd710eb9e.html',
            appUrl: `/editor?project=${PROJECT_ID}`,
            theme: 'dark',
            fullPage: false,
            selectCue: true,
            click: '[data-tour="export"]',
            clickTab: 'Video (MP4)',
        },
        {
            name: 'export_light',
            artifact: '5f1e7960-2ec1-4d1a-89a2-466cd4860f0a.html',
            appUrl: `/editor?project=${PROJECT_ID}`,
            theme: 'light',
            fullPage: false,
            selectCue: true,
            click: '[data-tour="export"]',
            clickTab: 'Video (MP4)',
        },
        {
            name: 'editor_dark',
            artifact: '62683541-b3bc-4c2e-8074-99d491f3d828.html',
            appUrl: `/editor?project=${PROJECT_ID}`,
            theme: 'dark',
            fullPage: false,
            selectCue: true,
        },
        {
            name: 'editor_light',
            artifact: '285741f8-c342-4856-8f55-fd4213ab2ae0.html',
            appUrl: `/editor?project=${PROJECT_ID}`,
            theme: 'light',
            fullPage: false,
            selectCue: true,
        },
        // Mode B (lanes) has no dedicated artifact mockup — the design artifact has no
        // Editor-lanes section at all (docs/qa/fidelity-proof/parity-table.md). Reusing
        // the same Editor artifact as editor_dark/editor_light is an honest styling-
        // consistency check (same --sy- tokens, same chrome), not a literal layout match.
        {
            name: 'editor_lanes_dark',
            artifact: '62683541-b3bc-4c2e-8074-99d491f3d828.html',
            appUrl: '/editor?project=27',
            theme: 'dark',
            fullPage: false,
            selectCue: true,
            click: '[data-timeline-mode="lanes"]',
            waitForDialog: false,
        },
        {
            name: 'editor_lanes_light',
            artifact: '285741f8-c342-4856-8f55-fd4213ab2ae0.html',
            appUrl: '/editor?project=27',
            theme: 'light',
            fullPage: false,
            selectCue: true,
            click: '[data-timeline-mode="lanes"]',
            waitForDialog: false,
        },
    ];

    const only = process.env.FIDELITY_PAIRS?.split(',').map((s) => s.trim());
    const selected = only ? pairs.filter((pair) => only.includes(pair.name)) : pairs;

    for (const pair of selected) {
        const artifactPng = path.join(OUT, `${pair.name}_artifact.png`);
        const appPng = path.join(OUT, `${pair.name}_app.png`);
        const sidePng = path.join(OUT, `${pair.name}_sidebyside.png`);
        const fullPage = pair.fullPage ?? true;
        await screenshotArtifact(browser, pair.artifact, artifactPng, { fullPage });
        await screenshotApp(browser, pair.appUrl, pair.theme, appPng, {
            fullPage,
            click: pair.click,
            waitForDialog: pair.waitForDialog ?? true,
            selectCue: pair.selectCue,
            clickTab: pair.clickTab,
        });
        await composeSideBySide(browser, artifactPng, appPng, sidePng, pair.name);
        console.log('captured', pair.name);
    }

    await browser.close();
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
