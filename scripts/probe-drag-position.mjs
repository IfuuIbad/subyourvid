// Screenshot + behavior evidence for the drag-to-position subtitle feature:
//   1. Dragging the cue text on the preview canvas shows the safe-area
//      border, an active snap guide, a handle box, and a live X/Y readout.
//   2. Releasing the drag persists a ratio position override on the cue
//      (survives reload) and the PropertiesPanel Position fields + reset
//      button reflect it.
//   3. Both themes render the feature with readable contrast.
//
// Run: node scripts/probe-drag-position.mjs
// Needs the app on 127.0.0.1:8000 and %TEMP%\syv-qa\fixture30.mp4.
// Screenshots land in docs/qa/drag-position/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE = path.join(os.tmpdir(), 'syv-qa', 'fixture30.mp4');
const SHOTS = path.join(process.cwd(), 'docs', 'qa', 'drag-position');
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

const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

// ---- setup: upload -> editor, seed one cue starting at frame 0 (so the
// default playhead position already has it active, no seeking needed) ----
// Set locale/theme with a plain evaluate (not evaluateOnNewDocument, which
// would re-fire and stomp the later light-theme switch on every reload).
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await page.evaluate(() => {
    window.localStorage.setItem('subyourvid.locale', 'id');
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
            { id: 1, name: 'Pembicara A', color: '#60a5fa' },
            { id: 2, name: 'Pembicara B', color: '#f472b6' },
        ],
        cues: [{ id: 1, startFrame: 0, endFrame: 90, text: 'geser aku' }],
    };
    const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
    });
    return { ok: res.ok, status: res.status, body: await res.text(), current };
}, subtitleUrl);
check(
    'setup: single cue seeded with default (un-overridden) style',
    seeded.ok,
    `status=${seeded.status} body=${seeded.body} current=${JSON.stringify(seeded.current)}`,
);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);

const cueRow = await page.$('[data-cue-row="1"]');
await cueRow.click();
await sleep(300);
// Position section is collapsed by default (propertiesSections.ts); open it
// so the fields/reset button are actually visible and clickable.
await page.$eval('[data-section="position"] summary', (el) => el.click());
await sleep(150);

// ---- 1. drag the cue from its default bottom-center spot toward the exact
// center (0.5, 0.5): default style is alignment BottomCenter, marginV 60 on a
// 1080-reference height, so y = height * (1 - 60/1080) = height * 17/18. ----
const canvas = await page.$('canvas');
const box = await canvas.boundingBox();
check('setup: preview canvas visible', Boolean(box));
const startX = box.x + box.width / 2;
const startY = box.y + box.height * (17 / 18);
const centerX = box.x + box.width / 2;
const centerY = box.y + box.height / 2;

await page.mouse.move(startX, startY);
await page.mouse.down();
await page.mouse.move(startX, startY - 10, { steps: 2 }); // confirm pickup before screenshotting
await sleep(100);
await shot('probe-drag-picked-up.png');

await page.mouse.move(centerX, centerY, { steps: 20 });
await sleep(150);
await shot('probe-drag-snap-center.png');
await page.mouse.up();
await sleep(1000);

const afterDrag = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
const cue1 = afterDrag.cues.find((c) => c.id === 1);
const persistedPosition = cue1?.style?.position;
check(
    'drop persists a center-ish ratio position override on the cue',
    Boolean(persistedPosition) &&
        Math.abs(persistedPosition.x - 0.5) < 0.03 &&
        Math.abs(persistedPosition.y - 0.5) < 0.03,
    JSON.stringify(persistedPosition),
);
await shot('probe-drag-properties-panel-dark.png');

// ---- 2. survives reload ----
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await (await page.$('[data-cue-row="1"]')).click();
await sleep(300);
const resetBtn = await page.$('[data-position-reset]');
const resetEnabled = resetBtn ? !(await (await resetBtn.getProperty('disabled')).jsonValue()) : false;
check('after reload: Position reset button is enabled (override present)', resetEnabled);
await shot('probe-drag-reload-persisted-dark.png');

// ---- 3. light theme ----
await page.evaluate(() => window.localStorage.setItem('subyourvid.theme', 'light'));
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
await (await page.$('[data-cue-row="1"]')).click();
await sleep(300);
await shot('probe-drag-reload-persisted-light.png');

// ---- 4. Reset clears the override back to the alignment default ----
await (await page.$('[data-position-reset]')).click();
await sleep(2000);
const afterReset = await page.evaluate((url) => fetch(url).then((r) => r.json()), subtitleUrl);
check(
    'reset clears the position override',
    afterReset.cues.find((c) => c.id === 1)?.style?.position === undefined,
    JSON.stringify(afterReset.cues),
);

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) {
    console.log(failures.map((f) => ` - ${f}`).join('\n'));
    process.exitCode = 1;
}
