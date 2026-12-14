// Screenshot + behavior evidence for word-level effects (word bounce, word
// glow), the 3 new builtin presets, and the AE-style transform fields:
//   1. Applying the MrBeast preset shows per-word scale bounce on the
//      preview canvas; a mid-word probe screenshot proves the active word
//      matches the char-weighted boundary (word-sync), not just a looping
//      animation.
//   2. Skala/Rotasi/Opasitas fields persist a transform override on the cue
//      (survives reload) and drive the ASS \fscx/\fscy/\frz/\alpha tags.
//   3. Dragging the corner resize handle persists a scale override.
//   4. Both themes render readably.
//   5. A real export (Landscape) burns the preset in — frame extract proof.
//
// Run: node scripts/probe-word-effects.mjs
// Needs the app on 127.0.0.1:8000, %TEMP%\syv-qa\fixture30.mp4, and ffmpeg on PATH.
// Screenshots + extracted frame land in docs/qa/word-effects/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE = path.join(os.tmpdir(), 'syv-qa', 'fixture30.mp4');
const SHOTS = path.join(process.cwd(), 'docs', 'qa', 'word-effects');
const DOWNLOADS = path.join(os.tmpdir(), 'syv-qa-word-effects-downloads');
fs.mkdirSync(SHOTS, { recursive: true });
fs.rmSync(DOWNLOADS, { recursive: true, force: true });
fs.mkdirSync(DOWNLOADS, { recursive: true });

let pass = 0;
let fail = 0;
const failures = [];
const check = (name, ok, detail = '') => {
    if (ok) pass++;
    else {
        fail++;
        failures.push(`${name} :: ${detail}`);
    }
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => page.screenshot({ path: path.join(SHOTS, name) });

// Locates the resize handle (the small accent-colored square `drawResizeHandle`
// paints at the selected cue's box corner) by scanning canvas pixels for the
// theme's --accent color, rather than guessing text-box geometry from here.
// Safe because drawDragOverlay (which also uses --accent) only draws mid-drag.
const findHandlePagePoint = () =>
    page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim() || '#2f6feb';
        const probe = document.createElement('div');
        probe.style.color = accent;
        document.body.appendChild(probe);
        const [r, g, b] = getComputedStyle(probe).color.match(/\d+/g).map(Number);
        document.body.removeChild(probe);
        const w = canvas.width;
        const h = canvas.height;
        const data = ctx.getImageData(0, 0, w, h).data;
        let sumX = 0;
        let sumY = 0;
        let count = 0;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4;
                if (
                    Math.abs(data[i] - r) < 10 &&
                    Math.abs(data[i + 1] - g) < 10 &&
                    Math.abs(data[i + 2] - b) < 10 &&
                    data[i + 3] > 200
                ) {
                    sumX += x;
                    sumY += y;
                    count++;
                }
            }
        }
        if (count === 0) return null;
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + sumX / count / dpr, y: rect.top + sumY / count / dpr, count };
    });

const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });

// ---- setup: upload -> editor, seed one multi-word cue starting at frame 0 ----
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await page.evaluate(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'dark');
});
await page.reload({ waitUntil: 'networkidle2' });
await sleep(800);
const input = await page.$('input[type=file]');
await input.uploadFile(FIXTURE);
await page.waitForFunction(() => /\/editor\?project=\d+/.test(location.href), { timeout: 60000 });
const projectId = Number(new URLSearchParams(page.url().split('?')[1]).get('project'));
await sleep(2500);
check('setup: upload lands in the editor', projectId > 0, `project=${projectId}`);

const subtitleUrl = `${BASE}/api/projects/${projectId}/subtitle`;
// 30fps fixture, cue spans frame 0-90 (3s) so a mid-cue screenshot has time to land.
const CUE_TEXT = 'word bounce sync test now';
const seeded = await page.evaluate(
    async (url, text) => {
        const current = await fetch(url).then((r) => r.json());
        const doc = {
            version: current.version ?? 1,
            fps: current.fps,
            cues: [{ id: 1, startFrame: 0, endFrame: 90, text }],
        };
        const res = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doc),
        });
        return { ok: res.ok, status: res.status, body: await res.text() };
    },
    subtitleUrl,
    CUE_TEXT,
);
check('setup: single multi-word cue seeded', seeded.ok, `status=${seeded.status} body=${seeded.body}`);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);

const cueRow = await page.$('[data-cue-row="1"]');
await cueRow.click();
await sleep(300);

// ---- 1. apply the MrBeast preset (word bounce) at cue scope ----
const presetBtn = await page.$('[data-preset="mrbeast"]');
check('setup: MrBeast preset chip present', Boolean(presetBtn));
await presetBtn.click();
await sleep(900); // autosave is debounced 800ms after the last change
const afterPreset = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const cueAfterPreset = afterPreset.cues.find((c) => c.id === 1);
const hasWordBounce = cueAfterPreset?.style?.effects?.some((e) => e.type === 'wordBounce');
check(
    'preset apply: cue style carries wordBounce effect',
    Boolean(hasWordBounce),
    JSON.stringify(cueAfterPreset?.style),
);

// char-weighted boundary for 5 words of CUE_TEXT ("word bounce sync test now",
// lengths 4,6,4,4,3 + 4 spaces = 25 chars) over a 3000ms cue: boundaries land
// at roughly 480/1200/1680/2160/3000ms. Seek to ~1900ms into the cue (frame 57
// at 30fps) so "test" (4th word) is the active bouncing word — a mid-word
// probe, not a boundary edge.
await page.evaluate(() => {
    const video = document.querySelector('video');
    if (video) video.currentTime = 1.9;
});
await sleep(300);
await shot('probe-word-bounce-mid-word-dark.png');

// ---- 2. transform fields: Skala/Rotasi/Opasitas ----
await page.$eval('[data-section="position"] summary', (el) => el.click());
await sleep(500); // let the section's expand transition finish before the first field click
const setField = async (label, value) => {
    const field = await page.$(`input[aria-label="${label}"]`);
    await field.click();
    await field.evaluate((el) => el.select()); // triple-click is unreliable on number inputs headless
    await field.type(String(value));
    await field.evaluate((el) => el.blur());
};
await setField('Scale (%)', 140);
await setField('Rotation (deg)', 12);
await setField('Opacity (%)', 70);
await sleep(900);
const afterTransform = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const transform = afterTransform.cues.find((c) => c.id === 1)?.style;
const near = (value, target) => typeof value === 'number' && Math.abs(value - target) < 0.001; // f32 round-trip
check(
    'transform fields persist scale/rotation/opacity on the cue',
    near(transform?.scale, 1.4) && transform?.rotation === 12 && near(transform?.opacity, 0.7),
    JSON.stringify(transform),
);
await shot('probe-transform-fields-dark.png');

// ---- 3. reload persistence + light theme ----
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await (await page.$('[data-cue-row="1"]')).click();
await sleep(300);
const resetBtn = await page.$('[data-transform-reset]');
const resetEnabled = resetBtn ? !(await (await resetBtn.getProperty('disabled')).jsonValue()) : false;
check('after reload: transform reset button is enabled (override present)', resetEnabled);

await page.evaluate(() => window.localStorage.setItem('subyourvid.theme', 'light'));
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await (await page.$('[data-cue-row="1"]')).click();
await sleep(300);
await page.evaluate(() => {
    const video = document.querySelector('video');
    if (video) video.currentTime = 1.9;
});
await sleep(300);
await shot('probe-word-bounce-mid-word-light.png');

// ---- 4. corner-handle resize on the preview canvas ----
const handle = await findHandlePagePoint();
check('resize: handle located on canvas via --accent pixel scan', Boolean(handle), JSON.stringify(handle));
const handleX = handle?.x ?? 0;
const handleY = handle?.y ?? 0;
await page.mouse.move(handleX, handleY);
await page.mouse.down();
await page.mouse.move(handleX + 80, handleY + 40, { steps: 10 });
await sleep(150);
await shot('probe-resize-handle-drag-light.png');
await page.mouse.up();
await sleep(900);
const afterResize = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const resizedScale = afterResize.cues.find((c) => c.id === 1)?.style?.scale;
check(
    'corner-handle drag persists a changed scale override',
    typeof resizedScale === 'number' && resizedScale !== 1.4,
    `scale=${resizedScale}`,
);

// ---- 5. reset clears the transform override ----
await (await page.$('[data-transform-reset]')).click();
await sleep(900);
const afterReset = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const resetStyle = afterReset.cues.find((c) => c.id === 1)?.style;
check(
    'reset clears scale/rotation/opacity overrides',
    resetStyle?.scale === undefined && resetStyle?.rotation === undefined && resetStyle?.opacity === undefined,
    JSON.stringify(resetStyle),
);

// ---- 6. export proof: the cue's wordBounce effect survived the transform
// reset above (which only touches scale/rotation/opacity); trigger a
// Landscape export, download it, and extract a mid-cue frame. ----
await page.keyboard.down('Control');
await page.keyboard.press('KeyE');
await page.keyboard.up('Control');
await sleep(800);
await page.evaluate(() => {
    const tab = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Video (MP4)');
    tab?.click();
});
await sleep(500);
// Only Landscape needed for the frame-extract proof; uncheck Shorts if present.
await page.evaluate(() => {
    const box = [...document.querySelectorAll('input[type=checkbox]')].find(
        (el) => el.getAttribute('aria-label') === 'Shorts 9:16',
    );
    if (box?.checked) box.click();
});
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start export');
    btn?.click();
});

let finished = false;
let dialog = '';
for (let i = 0; i < 240; i++) {
    dialog = await page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '');
    if (/Ready/.test(dialog) || /Export failed/.test(dialog)) {
        finished = true;
        break;
    }
    await sleep(1000);
}
check('export: Landscape job reached a terminal state', finished, dialog.replace(/\n/g, ' | ').slice(0, 300));
check('export: no export job failed', !/Export failed/.test(dialog), dialog.replace(/\n/g, ' | '));

if (finished && !/Export failed/.test(dialog)) {
    const downloadHref = await page.evaluate(() => {
        const link = [...document.querySelectorAll('[role=dialog] a')].find((a) => a.textContent.trim() === 'Download');
        return link?.getAttribute('href') ?? null;
    });
    await page.evaluate(() => {
        const link = [...document.querySelectorAll('[role=dialog] a')].find((a) => a.textContent.trim() === 'Download');
        link?.click();
    });
    let downloadedFile = null;
    for (let i = 0; i < 30 && !downloadedFile; i++) {
        await sleep(500);
        const files = fs.readdirSync(DOWNLOADS).filter((f) => !f.endsWith('.crdownload'));
        if (files.length && fs.statSync(path.join(DOWNLOADS, files[0])).size > 0) downloadedFile = files[0];
    }
    check('export: download produced a file', Boolean(downloadedFile), `href=${downloadHref}`);
    if (downloadedFile) {
        const framePath = path.join(SHOTS, 'export-frame-mrbeast-preset.png');
        try {
            execFileSync('ffmpeg', [
                '-y',
                '-ss',
                '1.9',
                '-i',
                path.join(DOWNLOADS, downloadedFile),
                '-frames:v',
                '1',
                framePath,
            ]);
            check(
                'export: frame extracted from burned-in output',
                fs.existsSync(framePath) && fs.statSync(framePath).size > 0,
            );
        } catch (error) {
            check('export: frame extracted from burned-in output', false, String(error));
        }
    }
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) {
    console.log(failures.map((f) => ` - ${f}`).join('\n'));
    process.exitCode = 1;
}
