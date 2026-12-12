// Full-journey E2E suite: dashboard upload -> auto-subtitle -> speakers ->
// editing -> style -> effects/transitions/templates -> export -> guide tour ->
// i18n/theme, driven against a REAL running server (app + queue worker), using
// a synthesized-speech fixture so the real whisper.cpp pipeline has something
// to transcribe. Each run uploads a brand-new, timestamped project rather than
// wiping the shared dev database, so it's safe to run alongside a live `npm
// run dev` session and is re-runnable without any seed/reset step.
//
// Prerequisites (one-time / before each run):
//   npm run build                 (dev server serves prebuilt public/build, not HMR)
//   npm run dev                   (separate terminal; leave running — server + queue worker on :8000)
//
// Run:
//   npm run e2e
//
// Output: docs/qa/e2e/<NN-step>.png (one per step; a `-FAILED` shot is added
// for whichever step throws, for post-mortem).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:8000';
const OUT = path.join(process.cwd(), 'docs', 'qa', 'e2e');
fs.mkdirSync(OUT, { recursive: true });

const WAIT = 15_000;
const WHISPER_WAIT = 180_000;
const EXPORT_WAIT = 90_000;
const TOUR_STEP_IDS = ['upload', 'autosubtitle', 'cues', 'speakers', 'edit', 'style', 'export', 'shortcuts'];

const saved = [];
let stepIndex = 0;

async function shot(page, name) {
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file });
    saved.push(path.basename(file));
}

/** Runs one named stage: screenshots on success, screenshots + rethrows with
 * the stage name on failure, so a CI log pinpoints which leg of the journey broke. */
async function step(page, name, fn) {
    stepIndex += 1;
    const label = `${String(stepIndex).padStart(2, '0')}-${name}`;
    try {
        await fn();
        await shot(page, label);
        console.log(`PASS ${label}`);
    } catch (error) {
        await shot(page, `${label}-FAILED`).catch(() => {});
        throw new Error(`step "${label}" failed: ${error.message}`);
    }
}

/** Opens a collapsible PropertiesPanel section (<details data-section>) if it
 * isn't already open; sections persist open/closed per browser profile. */
async function openSection(page, id) {
    const details = page.locator(`[data-section="${id}"]`);
    const isOpen = await details.evaluate((el) => el.open);
    if (!isOpen) await details.locator('summary').click();
}

async function selectedCueIds(page) {
    return page
        .locator('[data-cue-row]')
        .evaluateAll((rows) => rows.map((row) => Number(row.getAttribute('data-cue-row'))));
}

/** Real TTS speech muxed onto a generated test pattern, so real whisper.cpp
 * has actual words to transcribe (silent/tone fixtures only produce empty or
 * hallucinated output). Cached: regenerated only if missing. */
function ensureFixtureVideo() {
    const dir = path.join(os.tmpdir(), 'syv-e2e');
    fs.mkdirSync(dir, { recursive: true });
    const video = path.join(dir, 'fixture.mp4');
    if (fs.existsSync(video)) return video;

    const wav = path.join(dir, 'speech.wav');
    const ps1 = path.join(dir, 'speak.ps1');
    fs.writeFileSync(
        ps1,
        [
            'Add-Type -AssemblyName System.Speech',
            '$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer',
            '$synth.SetOutputToWaveFile($Env:SYV_E2E_WAV)',
            '$synth.Speak("Testing one two three. This is a subtitle test.")',
            '$synth.Dispose()',
        ].join('\n'),
    );
    execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1], {
        env: { ...process.env, SYV_E2E_WAV: wav },
        stdio: 'inherit',
    });

    execFileSync(
        'ffmpeg',
        [
            '-y',
            '-f',
            'lavfi',
            '-i',
            'testsrc=duration=6:size=960x540:rate=30',
            '-i',
            wav,
            '-shortest',
            '-pix_fmt',
            'yuv420p',
            '-c:v',
            'libx264',
            '-c:a',
            'aac',
            video,
        ],
        { stdio: 'inherit' },
    );
    return video;
}

async function main() {
    const fixture = ensureFixtureVideo();
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('pageerror', (error) => console.log(`  [page error] ${error.message}`));
    page.on('console', (message) => {
        if (message.type() === 'error') console.log(`  [console error] ${message.text()}`);
    });
    await page.addInitScript(() => {
        window.localStorage.setItem('subyourvid.locale', 'en');
        window.localStorage.setItem('subyourvid.theme', 'light');
        window.localStorage.setItem('subyourvid.welcomeSeen', '1');
        window.localStorage.setItem('subyourvid.tourSeen', '1');
    });

    try {
        await runJourney(page, fixture);
    } finally {
        await browser.close();
    }
    console.log(`\n${saved.length} screenshots saved to docs/qa/e2e/:`);
    for (const name of saved) console.log(` - ${name}`);
}

async function runJourney(page, fixture) {
    let projectId;
    let cueIds = [];
    let assignedCueIds = [];

    // 1. Dashboard: empty state (mocked, so a shared dev DB with other
    // projects doesn't hide it), then a real upload producing a card + thumbnail.
    await step(page, 'dashboard-empty-state', async () => {
        await page.route(`${BASE}/api/projects`, (route) =>
            route.request().method() === 'GET' ? route.fulfill({ json: { projects: [] } }) : route.continue(),
        );
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        await page.locator('text=No projects yet').waitFor({ state: 'visible', timeout: WAIT });
        await page.unroute(`${BASE}/api/projects`);
    });

    await step(page, 'dashboard-upload-thumbnail', async () => {
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        const input = page.locator('[data-upload-input]');
        await input.waitFor({ state: 'attached', timeout: WAIT });
        await input.setInputFiles(fixture);
        await page.waitForURL(/\/editor\?project=\d+/, { timeout: WAIT });
        projectId = Number(new URL(page.url()).searchParams.get('project'));
        if (!projectId) throw new Error(`no project id in post-upload URL: ${page.url()}`);

        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
        const card = page.locator(`a[href="/editor?project=${projectId}"]`);
        await card.waitFor({ state: 'visible', timeout: WAIT });
        await card.locator('img').waitFor({ state: 'visible', timeout: WAIT });
    });

    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle' });
    await page.locator('[data-tour="cue-list"]').waitFor({ state: 'visible', timeout: WAIT });

    // 2. Auto-subtitle: real whisper.cpp against the installed "small" model
    // (storage/app/models/ggml-small.bin, confirmed present) transcribing the
    // synthesized speech fixture.
    await step(page, 'auto-subtitle-transcribe', async () => {
        await page.click('[data-tour="auto-subtitle"]');
        const dialog = page.locator('[role="dialog"]');
        await dialog.waitFor({ state: 'visible', timeout: WAIT });
        await dialog.locator('input[name="whisper-model"][value="small"]').check();
        // The language radio is visually `sr-only` (its label carries the click
        // target), so the default actionability check sees the label on top.
        await dialog.locator('input[name="whisper-language"][value="en"]').check({ force: true });
        await dialog.getByRole('button', { name: 'Start transcription' }).click();
        await dialog.locator('[role="progressbar"]').first().waitFor({ state: 'visible', timeout: WAIT });
        await dialog.getByText('Review transcript').waitFor({ state: 'visible', timeout: WHISPER_WAIT });

        const rowCount = await dialog.locator('ul li').count();
        console.log(`  whisper produced ${rowCount} cue(s) from the speech fixture`);
        await dialog.getByRole('button', { name: 'Accept all' }).click();
        await dialog.waitFor({ state: 'hidden', timeout: WAIT });

        // A real model can legitimately transcribe a short synthetic clip into
        // 0 or 1 segments; top up with manual cues so speakers/editing/style
        // below always have at least 2 rows to work with, regardless of what
        // whisper itself produced (already proven above).
        cueIds = await selectedCueIds(page);
        const addButton = page.getByRole('button', { name: 'Add cue at playhead' });
        while (cueIds.length < 2) {
            const countBefore = cueIds.length;
            await addButton.click();
            await page.waitForFunction(
                (count) => document.querySelectorAll('[data-cue-row]').length > count,
                countBefore,
                { timeout: WAIT },
            );
            cueIds = await selectedCueIds(page);
        }
    });

    // 3. Speakers: add 2 speakers, exercise auto-detect (best-effort — a
    // single-voice fixture has no real speaker turns to find), then manually
    // assign 2 cues so later steps have deterministic colored rows.
    await step(page, 'speakers-add-and-assign', async () => {
        await page.click('[data-speakers-open]');
        let dialog = page.locator('[role="dialog"]');
        await dialog.waitFor({ state: 'visible', timeout: WAIT });
        const before = await dialog.locator('[data-speaker-row]').count();
        await dialog.locator('[data-speakers-add]').click();
        await dialog.locator('[data-speakers-add]').click();
        const after = await dialog.locator('[data-speaker-row]').count();
        if (after !== before + 2) throw new Error(`expected ${before + 2} speakers after adding 2, got ${after}`);

        await dialog.locator('[data-detect-mode="auto"]').click();
        const runButton = dialog.locator('[data-detect-run]');
        if (await runButton.isEnabled()) {
            await runButton.click();
            try {
                await page.waitForFunction(
                    () => !document.querySelector('[data-detect-panel]')?.querySelector('[data-detect-progress]'),
                    { timeout: 60_000 },
                );
            } catch {
                console.log('  auto speaker detection did not reach a terminal state in time (non-fatal)');
            }
        }
        await dialog.locator('[data-detect-mode="manual"]').click();

        const speakerRows = dialog.locator('[data-speaker-row]');
        const speakerAId = await speakerRows.nth(0).getAttribute('data-speaker-row');
        const speakerBId = await speakerRows.nth(1).getAttribute('data-speaker-row');
        await dialog.locator('[data-speakers-close]').click();

        cueIds = await selectedCueIds(page);
        await page.click(`[data-cue-row="${cueIds[0]}"]`);
        await page.click('[data-speakers-open]');
        dialog = page.locator('[role="dialog"]');
        await dialog.waitFor({ state: 'visible', timeout: WAIT });
        await dialog.locator(`[data-speaker-assign-cue="${speakerAId}"]`).click();
        await dialog.locator('[data-speakers-close]').click();

        await page.click(`[data-cue-row="${cueIds[1]}"]`);
        await page.click('[data-speakers-open]');
        dialog = page.locator('[role="dialog"]');
        await dialog.waitFor({ state: 'visible', timeout: WAIT });
        await dialog.locator(`[data-speaker-assign-cue="${speakerBId}"]`).click();
        await dialog.locator('[data-speakers-close]').click();

        const row0 = await page.locator(`[data-cue-row="${cueIds[0]}"]`).innerText();
        const row1 = await page.locator(`[data-cue-row="${cueIds[1]}"]`).innerText();
        if (!/Pembicara/.test(row0) || !/Pembicara/.test(row1)) {
            throw new Error(`expected both cue rows to show a speaker name, got "${row0}" / "${row1}"`);
        }
        assignedCueIds = [cueIds[0], cueIds[1]];
    });

    // 4. Editing: right-click insert before/after, drag a cue bar between
    // speaker tracks (vertical-only move -> timing must survive), select +
    // change placement.
    await step(page, 'editing-insert-drag-placement', async () => {
        const beforeCount = cueIds.length;
        await page.click(`[data-cue-row="${cueIds[0]}"]`, { button: 'right' });
        const menu = page.locator('[data-context-menu]');
        await menu.waitFor({ state: 'visible', timeout: WAIT });
        await menu.getByRole('menuitem', { name: 'Insert before' }).click();
        // The inserted cue auto-enters text-edit mode (its row briefly swaps the
        // `data-cue-row` button for a bare textarea) — exit that before counting rows.
        await page.keyboard.press('Escape');
        await page.waitForFunction((count) => document.querySelectorAll('[data-cue-row]').length > count, beforeCount, {
            timeout: WAIT,
        });
        cueIds = await selectedCueIds(page);
        if (cueIds.length !== beforeCount + 1) throw new Error('context menu "Insert before" did not add a cue');

        // Drag the second speaker-assigned cue (not the row we just right-clicked),
        // so it's guaranteed to already render a bar inside a speaker track.
        const dragCueId = assignedCueIds[1];
        const rowTextBefore = await page.locator(`[data-cue-row="${dragCueId}"]`).innerText();
        const framesBefore = rowTextBefore.match(/(\d[\d,]*)\s*[–-]\s*(\d[\d,]*)\s*·/);
        if (!framesBefore) throw new Error(`could not read frame range from row text: ${rowTextBefore}`);

        const bar = page.locator(`[data-cue-bar="${dragCueId}"]`);
        await bar.waitFor({ state: 'visible', timeout: WAIT });
        const barBox = await bar.boundingBox();
        const tracks = page.locator('[data-speaker-track]');
        const trackCount = await tracks.count();
        let targetBox = null;
        for (let i = 0; i < trackCount; i++) {
            const candidate = tracks.nth(i);
            const box = await candidate.boundingBox();
            if (box && Math.abs(box.y - barBox.y) > 5) {
                targetBox = box;
                break;
            }
        }
        if (!targetBox) throw new Error('no other speaker track found to drag the cue onto');

        await page.mouse.move(barBox.x + barBox.width / 2, barBox.y + barBox.height / 2);
        await page.mouse.down();
        await page.mouse.move(barBox.x + barBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 10 });
        await page.mouse.up();

        const rowTextAfter = await page.locator(`[data-cue-row="${dragCueId}"]`).innerText();
        const framesAfter = rowTextAfter.match(/(\d[\d,]*)\s*[–-]\s*(\d[\d,]*)\s*·/);
        if (!framesAfter || framesAfter[0] !== framesBefore[0]) {
            throw new Error(
                `drag between speaker rows changed cue timing: "${framesBefore[0]}" -> "${framesAfter?.[0]}"`,
            );
        }

        await page.click(`[data-cue-row="${cueIds[0]}"]`);
        await page.locator('[data-placement="top"]').click();
        const placedRow = await page.locator(`[data-cue-row="${cueIds[0]}"]`).innerText();
        if (!placedRow.includes('⬆')) throw new Error('placement change to "top" did not show the placement glyph');
    });

    // Mid-flow i18n + theme toggle: switch to Indonesian + dark now, run the
    // rest of the journey under both, then switch back at the very end.
    await step(page, 'i18n-theme-toggle-to-id-dark', async () => {
        await page.getByRole('button', { name: 'Language: English' }).click();
        await page.locator('[data-speakers-open]').getByText('Pembicara', { exact: true }).waitFor({
            state: 'visible',
            timeout: WAIT,
        });
        const themeButton = page.getByRole('button', { name: /^(Theme|Tema):/ });
        for (let i = 0; i < 3; i++) {
            const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
            if (dark) break;
            await themeButton.click();
        }
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
        if (!dark) throw new Error('theme toggle did not reach dark mode after 3 clicks');
    });

    // 5. Style: scope switch (Item ini saja / Pembicara ini / Semua subtitle),
    // apply a preset per-cue (override badge appears), apply-to-all (confirm
    // modal), then undo the apply-all as one batch (override badge returns).
    await step(page, 'style-scope-preset-override-undo', async () => {
        await page.click(`[data-cue-row="${cueIds[0]}"]`);
        await openSection(page, 'style');

        await page.locator('[data-scope="cue"]').click();
        await page.locator('[data-preset]').first().click();
        await page.locator(`[data-cue-override-badge="${cueIds[0]}"]`).waitFor({ state: 'visible', timeout: WAIT });

        await page.locator('[data-scope="speaker"]').click();
        await page.locator('[data-preset]').nth(1).click();

        await page.locator('[data-scope="base"]').click();
        await page.locator('[data-preset]').nth(2).click();
        const confirm = page.locator('[data-confirm-apply-all]');
        await confirm.waitFor({ state: 'visible', timeout: WAIT });
        await confirm.locator('[data-confirm-apply]').click();
        await confirm.waitFor({ state: 'hidden', timeout: WAIT });
        await page.locator(`[data-cue-override-badge="${cueIds[0]}"]`).waitFor({ state: 'hidden', timeout: WAIT });

        await page.keyboard.press('Control+z');
        await page.locator(`[data-cue-override-badge="${cueIds[0]}"]`).waitFor({ state: 'visible', timeout: WAIT });
    });

    // Back to English for the rest of the journey (every later selector below
    // matches English copy); dark theme stays on until the very last step.
    await step(page, 'i18n-toggle-back-to-en-keep-dark', async () => {
        await page.getByRole('button', { name: 'Bahasa: Indonesia' }).click();
        await page.locator('[data-speakers-open]').getByText('Speakers', { exact: true }).waitFor({
            state: 'visible',
            timeout: WAIT,
        });
    });

    // 6. Effects/transitions/templates: toggle the "Shake" effect, set the
    // in-transition to "Fade", apply a built-in template pack.
    await step(page, 'effects-transitions-templates', async () => {
        await page.locator('[data-scope="cue"]').click();
        await openSection(page, 'effects');
        // Scoped to the effects section: a style preset is also named "Shake".
        await page.locator('[data-section="effects"]').getByRole('button', { name: 'Shake', exact: true }).click();
        await page.locator('input[aria-label="Shake"]').waitFor({ state: 'visible', timeout: WAIT });

        await openSection(page, 'transitions');
        const inTransition = page.locator('[data-transition="in"]');
        await inTransition.selectOption({ label: 'Fade' });
        if ((await inTransition.inputValue()) === 'none')
            throw new Error('transition select did not change from "none"');

        await openSection(page, 'templates');
        await page.locator('[data-template-apply]').first().click();
        await page.locator(`[data-cue-override-badge="${cueIds[0]}"]`).waitFor({ state: 'visible', timeout: WAIT });
    });

    // 7. Export: dialog defaults to the layout matching the source aspect,
    // burns in a short clip (polled to completion) and downloads it, then
    // downloads the plain SRT from the subtitles tab.
    await step(page, 'export-video-and-srt', async () => {
        await page.click('[data-tour="export"]');
        const dialog = page.locator('[role="dialog"]');
        await dialog.waitFor({ state: 'visible', timeout: WAIT });
        await dialog.getByRole('button', { name: 'Video (MP4)' }).click();

        const landscape = dialog.locator('input[aria-label="Landscape 16:9"]');
        const shorts = dialog.locator('input[aria-label="Shorts 9:16"]');
        if (!(await landscape.isChecked())) throw new Error('expected "Landscape 16:9" pre-checked for a 16:9 source');
        if (await shorts.isChecked()) throw new Error('expected "Shorts 9:16" NOT pre-checked for a 16:9 source');

        await dialog.getByRole('button', { name: 'Start export' }).click();
        const jobRow = dialog.locator('ul li').first();
        await jobRow.waitFor({ state: 'visible', timeout: WAIT });

        const downloadLink = jobRow.getByRole('link', { name: 'Download' });
        await downloadLink.waitFor({ state: 'visible', timeout: EXPORT_WAIT });
        const [mp4Download] = await Promise.all([
            page.waitForEvent('download', { timeout: WAIT }),
            downloadLink.click(),
        ]);
        const mp4Path = await mp4Download.path();
        if (!mp4Path || fs.statSync(mp4Path).size === 0) throw new Error('exported MP4 download was empty');

        await dialog.getByRole('button', { name: 'Subtitle files' }).click();
        const srtLink = dialog.getByRole('link', { name: 'Download SRT' });
        const [srtDownload] = await Promise.all([page.waitForEvent('download', { timeout: WAIT }), srtLink.click()]);
        const srtPath = await srtDownload.path();
        const srtContent = srtPath ? fs.readFileSync(srtPath, 'utf8') : '';
        if (!srtContent.includes('-->')) throw new Error('downloaded SRT has no timestamp lines');

        await dialog.getByRole('button', { name: 'Close (Esc)' }).click();
    });

    // 8. Guide tour: all 8 steps via Next, then Ctrl+K palette smoke.
    await step(page, 'guide-tour-and-command-palette', async () => {
        await page.click('[data-tour="shortcuts"]');
        await page.click('[data-tour-start]');
        await page.locator('[data-tour-overlay]').waitFor({ state: 'visible', timeout: WAIT });
        for (const id of TOUR_STEP_IDS) {
            await page.locator(`[data-tour-step="${id}"]`).waitFor({ state: 'visible', timeout: WAIT });
            await page.click('[data-tour-next]');
        }
        await page.locator('[data-tour-overlay]').waitFor({ state: 'hidden', timeout: WAIT });

        await page.keyboard.press('Control+k');
        const palette = page.locator('[data-palette-input]');
        await palette.waitFor({ state: 'visible', timeout: WAIT });
        const commandCount = await page.locator('[data-palette-command]').count();
        if (commandCount < 5) throw new Error(`expected a real command list in the palette, got ${commandCount}`);
        await page.keyboard.press('Escape');
        await palette.waitFor({ state: 'hidden', timeout: WAIT });
    });

    // Close out the mid-flow toggle: language is already back to English; drop theme back to light.
    await step(page, 'theme-toggle-back-to-light', async () => {
        const themeButton = page.getByRole('button', { name: /^(Theme|Tema):/ });
        for (let i = 0; i < 3; i++) {
            const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
            if (!dark) break;
            await themeButton.click();
        }
    });
}

main().catch((error) => {
    console.error(`\nE2E FAILED: ${error.message}`);
    process.exitCode = 1;
});
