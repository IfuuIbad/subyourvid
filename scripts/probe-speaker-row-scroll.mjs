// Screenshot + behavior evidence for the speaker-tracks vertical-scroll bug:
// with many speakers, stacked rows ran taller than the timeline's visible
// area, had no vertical scrollbar, and the bottom rows were unreachable.
//
// Checks with 8 speaker rows:
//   1. the rows area can scroll vertically (scrollHeight > clientHeight)
//   2. wheel-scrolling the rows area reaches the last row
//   3. the label column (speaker names) and the ruler/video header stay at a
//      fixed screen position while the rows scroll
//   4. the last row's cue is selectable after scrolling to it
//
// Run: node scripts/probe-speaker-row-scroll.mjs
// Needs the app on 127.0.0.1:8000 and %TEMP%\syv-qa\fixture30.mp4.
// Screenshots land in %TEMP%\hermes-shots\speaker-row-scroll\.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE = path.join(os.tmpdir(), 'syv-qa', 'fixture30.mp4');
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'speaker-row-scroll');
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
const boxOf = async (selector) =>
    page.evaluate((sel) => {
        const rect = document.querySelector(sel)?.getBoundingClientRect();
        return rect ? { x: rect.x, y: rect.y } : null;
    }, selector);

const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
// Normal editor viewport: the preview/cue-list panels above the timeline
// already take real estate, so 8 rows (640px) still overflows the remaining
// timeline height, forcing the scroll behavior this probe checks.
await page.setViewport({ width: 1600, height: 1000 });

// ---- setup: upload -> editor, seed 8 speakers with one cue each ----
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(800);
const input = await page.$('input[type=file]');
await input.uploadFile(FIXTURE);
await page.waitForFunction(() => /\/editor\?project=\d+/.test(location.href), { timeout: 60000 });
const projectId = Number(new URLSearchParams(page.url().split('?')[1]).get('project'));
await sleep(2500);
check('setup: upload lands in the editor', projectId > 0, `project=${projectId}`);

const SPEAKER_COUNT = 8;
const seeded = await page.evaluate(
    async (id, speakerCount) => {
        const url = `/api/projects/${id}/subtitle`;
        const current = await fetch(url).then((r) => r.json());
        const project = await fetch(`/api/projects/${id}`).then((r) => r.json());
        const D = project.durationFrames;
        const at = (pct) => Math.round(D * pct);
        const speakers = Array.from({ length: speakerCount }, (_, i) => ({
            id: i + 1,
            name: `Speaker ${i + 1}`,
            color: ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb7185', '#2dd4bf', '#f97316'][i],
        }));
        const cues = speakers.map((speaker, i) => ({
            id: i + 1,
            startFrame: at(0.02 + i * 0.1),
            endFrame: at(0.07 + i * 0.1),
            text: `cue ${i + 1}`,
            speakerId: speaker.id,
        }));
        const doc = { version: current.version ?? 1, fps: current.fps, speakers, cues };
        const res = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doc),
        });
        return { ok: res.ok, lastCueId: cues[cues.length - 1].id };
    },
    projectId,
    SPEAKER_COUNT,
);
check('setup: 8-speaker doc seeded', seeded.ok);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);

// ---- 1. rows area has vertical overflow to scroll ----
const overflow = await page.evaluate(() => {
    const rows = document.querySelector('[data-timeline-rows]');
    return rows ? { scrollHeight: rows.scrollHeight, clientHeight: rows.clientHeight } : null;
});
check(
    'rows area has vertical overflow to scroll',
    Boolean(overflow) && overflow.scrollHeight > overflow.clientHeight,
    JSON.stringify(overflow),
);
await shot('01-top-row1-visible.png');

const lastRowKey = `speaker-${SPEAKER_COUNT}`;
const headerBoxBefore = await boxOf('[data-timeline-header]');
const labelsBoxBefore = await boxOf('[data-timeline-labels]');

// ---- 2. wheel over the rows reaches the last row ----
const rowsBox = await (await page.$('[data-timeline-rows]')).boundingBox();
await page.mouse.move(rowsBox.x + rowsBox.width / 2, rowsBox.y + rowsBox.height / 2);
await page.mouse.wheel({ deltaY: 2000 });
await sleep(300);
const lastRow = await page.$(`[data-speaker-row="${lastRowKey}"]`);
const lastRowBox = await lastRow?.boundingBox();
const viewportHeight = page.viewport().height;
check(
    'wheel-scroll reaches the last speaker row (label visible on screen)',
    Boolean(lastRowBox) && lastRowBox.y >= 0 && lastRowBox.y + lastRowBox.height <= viewportHeight,
    JSON.stringify(lastRowBox),
);
await shot('02-scrolled-to-last-row.png');

// ---- 3. label column + header stay fixed on screen while rows scrolled ----
const headerBoxAfter = await boxOf('[data-timeline-header]');
const labelsBoxAfter = await boxOf('[data-timeline-labels]');
check(
    'ruler/video header did not move on screen while rows scrolled',
    JSON.stringify(headerBoxBefore) === JSON.stringify(headerBoxAfter),
    `before=${JSON.stringify(headerBoxBefore)} after=${JSON.stringify(headerBoxAfter)}`,
);
check(
    'label column (speaker names) did not move on screen while rows scrolled',
    JSON.stringify(labelsBoxBefore) === JSON.stringify(labelsBoxAfter),
    `before=${JSON.stringify(labelsBoxBefore)} after=${JSON.stringify(labelsBoxAfter)}`,
);

// ---- 4. last row's cue is selectable after scrolling to it ----
const lastCueBar = await page.$(`[data-cue-bar="${seeded.lastCueId}"]`);
check('last cue bar is present in the DOM and visible', Boolean(lastCueBar) && Boolean(lastRowBox));
if (lastCueBar) {
    await lastCueBar.click();
    await sleep(200);
    const selected = await page.evaluate(
        (cueId) => document.querySelector(`[data-cue-bar="${cueId}"]`)?.className.includes('border-accent'),
        seeded.lastCueId,
    );
    check('clicking the last row cue selects it', Boolean(selected));
}
await shot('03-last-cue-selected.png');

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) {
    console.log(failures.map((f) => ` - ${f}`).join('\n'));
    process.exitCode = 1;
}
