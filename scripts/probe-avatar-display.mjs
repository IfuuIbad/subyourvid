// Screenshot + behavior evidence for the VTuber-style speaker avatar feature:
//   1. Default mode ('subtitle') draws no overlay at all.
//   2. 'name' mode draws a name-tag over the speaker's active cue.
//   3. 'avatar' mode draws the uploaded image instead, same position/size.
//   4. Dragging the avatar on the preview canvas persists a ratio position
//      override on the speaker (survives reload), and the SpeakersDialog
//      X/Y fields reflect it.
//   5. Both themes render readably.
//   6. A real export job burns the avatar into the output MP4 (frame proof).
//
// Run: node scripts/probe-avatar-display.mjs
// Needs the app on 127.0.0.1:8000 and %TEMP%\syv-qa\fixture30.mp4 + avatar_fixture.png.
// Screenshots land in docs/qa/avatar-display/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE = path.join(os.tmpdir(), 'syv-qa', 'fixture30.mp4');
const AVATAR = path.join(os.tmpdir(), 'syv-qa', 'avatar_fixture.png');
const SHOTS = path.join(process.cwd(), 'docs', 'qa', 'avatar-display');
fs.mkdirSync(SHOTS, { recursive: true });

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
// Avatar/name-tag entrance is a 200ms fade+rise from speech start (alpha=0 at
// frame 0 of the cue), so screenshots meant to show the overlay must land
// past that window -- seek the video element directly past frame ~10/30fps.
const seekPastEntrance = async () => {
    await page.evaluate(() => {
        const video = document.querySelector('video');
        if (video) video.currentTime = 10 / 30;
    });
    await sleep(300);
};

const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

// ---- setup: upload -> editor, seed 2 speakers + one cue for speaker 1 ----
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
const seeded = await page.evaluate(async (url) => {
    const current = await fetch(url).then((r) => r.json());
    const doc = {
        version: current.version ?? 1,
        fps: current.fps,
        speakers: [
            { id: 1, name: 'Budi', color: '#60a5fa' },
            { id: 2, name: 'Siti', color: '#f472b6' },
        ],
        cues: [{ id: 1, startFrame: 0, endFrame: 90, speakerId: 1, text: 'halo, ini Budi' }],
    };
    const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
    });
    return { ok: res.ok, status: res.status, body: await res.text() };
}, subtitleUrl);
check('setup: speakers + one active cue seeded', seeded.ok, JSON.stringify(seeded));
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);

// ---- 1. default mode: subtitle-only, no avatar overlay drawn ----
await shot('probe-avatar-mode-subtitle-dark.png');

// ---- 2. name-tag mode ----
await (await page.$('[data-speakers-open]')).click();
await sleep(500);
await page.click('[data-speaker-avatar-mode-option="1-name"]');
await sleep(1200);
await (await page.$('[data-speakers-close]')).click();
await sleep(1200);
await seekPastEntrance();
await shot('probe-avatar-mode-name-dark.png');

const afterName = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
check(
    'name mode persists displayMode=name on speaker 1',
    afterName.speakers.find((s) => s.id === 1)?.displayMode === 'name',
    JSON.stringify(afterName.speakers),
);

// ---- 3. avatar mode (upload image, switch mode) ----
await (await page.$('[data-speakers-open]')).click();
await sleep(500);
const fileInput = await page.$('[data-speaker-avatar-file="1"]');
await fileInput.uploadFile(AVATAR);
await page.waitForFunction(() => document.querySelector('[data-speaker-avatar-thumb="1"]') !== null, {
    timeout: 10000,
});
await sleep(500);
await page.click('[data-speaker-avatar-mode-option="1-avatar"]');
await sleep(500);
await shot('probe-avatar-dialog-avatar-mode-dark.png');
await (await page.$('[data-speakers-close]')).click();
await sleep(1200);
await seekPastEntrance();
await shot('probe-avatar-mode-avatar-dark.png');

const afterAvatar = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const speaker1 = afterAvatar.speakers.find((s) => s.id === 1);
check(
    'avatar mode persists displayMode=avatar + avatarPath on speaker 1',
    speaker1?.displayMode === 'avatar' && Boolean(speaker1?.avatarPath),
    JSON.stringify(speaker1),
);

// ---- 4. drag the avatar from its default bottom-right spot toward center ----
await seekPastEntrance();
const canvas = await page.$('canvas');
const box = await canvas.boundingBox();
check('setup: preview canvas visible', Boolean(box));
// default avatar position ratio is (0.815, 0.815) -- see lib/avatar.ts defaultAvatarPosition(0.27).
const startX = box.x + box.width * 0.815;
const startY = box.y + box.height * 0.815;
const centerX = box.x + box.width / 2;
const centerY = box.y + box.height / 2;

await page.mouse.move(startX, startY);
await page.mouse.down();
await page.mouse.move(startX - 10, startY - 10, { steps: 2 });
await sleep(100);
await shot('probe-avatar-drag-picked-up.png');
await page.mouse.move(centerX, centerY, { steps: 20 });
await sleep(150);
await shot('probe-avatar-drag-center.png');
await page.mouse.up();
await sleep(1000);

const afterDrag = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const draggedPosition = afterDrag.speakers.find((s) => s.id === 1)?.avatarPosition;
check(
    'drop persists a center-ish avatarPosition ratio on the speaker',
    Boolean(draggedPosition) && Math.abs(draggedPosition.x - 0.5) < 0.03 && Math.abs(draggedPosition.y - 0.5) < 0.03,
    JSON.stringify(draggedPosition),
);

// ---- survives reload; dialog X/Y fields reflect it ----
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await (await page.$('[data-speakers-open]')).click();
await sleep(300);
const xValue = await page.$eval('[data-speaker-avatar="1-x"]', (el) => Number(el.value));
const yValue = await page.$eval('[data-speaker-avatar="1-y"]', (el) => Number(el.value));
check(
    'after reload: X/Y fields show the persisted ~50% position',
    Math.abs(xValue - 50) < 3 && Math.abs(yValue - 50) < 3,
    `x=${xValue} y=${yValue}`,
);
await seekPastEntrance();
await shot('probe-avatar-reload-persisted-dark.png');
await (await page.$('[data-speakers-close]')).click();
await sleep(300);

// ---- 5. light theme ----
await page.evaluate(() => window.localStorage.setItem('subyourvid.theme', 'light'));
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await seekPastEntrance();
await shot('probe-avatar-mode-avatar-light.png');

// ---- 6. real export: burn the avatar into an MP4, extract a frame ----
const exportJobsUrl = `${BASE}/api/projects/${projectId}/export-jobs`;
const queued = await page.evaluate(async (url) => {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kinds: ['mp4_landscape'] }),
    });
    return { ok: res.ok, status: res.status, body: await res.json() };
}, exportJobsUrl);
check('export job queued', queued.ok, JSON.stringify(queued));
const jobId = queued.body?.jobs?.[0]?.id;

const done = await page.waitForFunction(
    async (url) => {
        const res = await fetch(url);
        const job = await res.json();
        return job.status === 'done' || job.status === 'failed' ? job : null;
    },
    { timeout: 120000, polling: 1000 },
    `${exportJobsUrl}/${jobId}`,
);
const finalJob = await done.jsonValue();
check('export job finished', finalJob.status === 'done', JSON.stringify(finalJob));

const downloadUrl = `${BASE}/api/projects/${projectId}/export-jobs/${jobId}/download`;
const videoBytes = await fetch(downloadUrl).then((r) => r.arrayBuffer());
const videoPath = path.join(SHOTS, 'exported.mp4');
fs.writeFileSync(videoPath, Buffer.from(videoBytes));
check('exported mp4 downloaded', fs.statSync(videoPath).size > 0, `size=${fs.statSync(videoPath).size}`);

const framePath = path.join(SHOTS, 'exported-frame.png');
execFileSync('ffmpeg', ['-y', '-ss', '1', '-i', videoPath, '-frames:v', '1', framePath]);
check('extracted a frame from the exported mp4', fs.existsSync(framePath));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) {
    console.log(failures.map((f) => ` - ${f}`).join('\n'));
    process.exitCode = 1;
}
