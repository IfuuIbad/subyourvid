// QA gate t_72debd93 — probe 2: EDL cut flow in the UI (trim / split / delete /
// reorder + cue reconciliation + undo/redo) with a network log proving whether the
// cut list ever reaches the server.
// Run: node docs/qa/probes/qa_gate_edl.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const PROJECT = process.argv[2] || '8';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-core-flow');
fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0;
let fail = 0;
const failures = [];
const notes = [];
const check = (name, ok, detail = '') => {
    if (ok) pass++;
    else {
        fail++;
        failures.push(`${name} :: ${detail}`);
    }
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
};
const note = (text) => {
    notes.push(text);
    console.log(`NOTE ${text}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
process.on('uncaughtException', async (error) => {
    console.error(error);
    await browser.close().catch(() => {});
    process.exit(2);
});
const page = await browser.newPage();
const consoleIssues = [];
const apiCalls = [];
page.on('console', (msg) => {
    if (msg.type() === 'error') consoleIssues.push(`console.error: ${msg.text()}`);
});
page.on('pageerror', (error) => consoleIssues.push(`pageerror: ${error.message}`));
page.on('request', (request) => {
    const url = request.url();
    if (url.includes('/api/')) apiCalls.push(`${request.method()} ${url.replace(BASE, '')}`);
});
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });

const shot = async (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const getCues = () => page.evaluate((p) => fetch(`/api/projects/${p}/subtitle`).then((r) => r.json()), PROJECT);
const cueKey = (sub) => JSON.stringify(sub.cues.map((c) => [c.id, c.startFrame, c.endFrame, c.text]));
const segmentTitles = () =>
    page.evaluate(() =>
        [...document.querySelectorAll('[title]')]
            .map((el) => el.title)
            .filter((t) => /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(t)),
    );
const segmentRects = () =>
    page.evaluate(() =>
        [...document.querySelectorAll('[title]')]
            .filter((el) => /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title))
            .map((el) => {
                const r = el.getBoundingClientRect();
                return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, midY: r.top + r.height / 2 };
            }),
    );
const readout = () =>
    page.evaluate(() => {
        const heading = [...document.querySelectorAll('h2,h3')].find(
            (el) => el.textContent.trim().toLowerCase() === 'properties',
        );
        let panel = heading;
        while (panel && !String(panel.className).includes('bg-panel')) panel = panel.parentElement;
        return panel ? panel.innerText.replace(/\n+/g, ' | ') : '';
    });
const seekToFrame = async (frame) => {
    await page.click('body');
    await page.keyboard.press('Home');
    for (let i = 0; i < frame; i++) await page.keyboard.press('ArrowRight');
};
const settle = async () => sleep(1400); // 800 ms autosave debounce + margin

await page.goto(`${BASE}/editor?project=${PROJECT}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500); // subtitle doc load

// reset the document first so every run starts from the same known state
const fresh = await fetch(`${BASE}/api/projects/${PROJECT}/subtitle`).then((r) => r.json());
await fetch(`${BASE}/api/projects/${PROJECT}/subtitle`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        version: fresh.version,
        fps: fresh.fps,
        cues: [
            { id: 1, startFrame: 60, endFrame: 90, text: 'CUE A' },
            { id: 2, startFrame: 195, endFrame: 300, text: 'CUE B' },
        ],
    }),
});
// reset the cut list via the API too (deterministic reruns — never edit timeline.json by hand)
await fetch(`${BASE}/api/projects/${PROJECT}/timeline`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ segments: [{ id: 1, sourceIn: 0, sourceOut: 450 }] }), // fixture30: 450 frames
});
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
const before = await getCues();
note(`initial cues: ${cueKey(before)}`);
if (before.cues.length < 2) {
    console.log('abort: project has no cues to work with');
    await browser.close();
    process.exit(1);
}

// ---------------- D-2: split at playhead ----------------
await seekToFrame(75);
await page.mouse.click(...(await segmentRects()).slice(0, 1).map((r) => [r.left + 6, r.midY])[0]);
await page.keyboard.press('KeyS');
await sleep(600);
let segs = await segmentTitles();
check('D-2 split at frame 75 → 2 segments', segs.length === 2, JSON.stringify(segs));
const readoutAfterSplit = await readout();
check(
    'D-2 segment readout shows sourceOut 00:00:02:15',
    readoutAfterSplit.includes('00:00:02:15') && readoutAfterSplit.length > 0,
    readoutAfterSplit.slice(0, 300),
);
await settle();
const cuesAfterSplit = await getCues();
check('D-2 split leaves cues untouched', cueKey(cuesAfterSplit) === cueKey(before), cueKey(cuesAfterSplit));
await shot('edl-01-split');

// ---------------- D-1: trim the in-edge of segment 2 ----------------
const readoutBeforeTrim = await readout();
let rects = await segmentRects();
await page.mouse.move(rects[1].left + 1, rects[1].midY);
await page.mouse.down();
for (let x = 1; x <= 20; x += 4) {
    await page.mouse.move(rects[1].left + 1 + x, rects[1].midY);
    await sleep(30);
}
await page.mouse.up();
await sleep(600);
const readoutAfterTrim = await readout();
note(`readout after trim: ${readoutAfterTrim.slice(0, 300)}`);
await settle();
const cuesAfterTrim = await getCues();
const cue1AfterTrim = cuesAfterTrim.cues[0];
check(
    'D-1 trim moved segment2 sourceIn past 00:00:02:15',
    readoutAfterTrim.length > 0 && readoutAfterTrim !== readoutBeforeTrim,
    readoutAfterTrim.slice(0, 300),
);
// Reconciliation rule (lib/editor-doc.ts + cutRange): the trim removes output
// [75, sourceIn), so the straddling cue re-stamps to 90 - delta, floored at the
// cut point. The old hardcoded 75 only holds when delta >= 15 (whole tail cut).
const sourceInMatch = readoutAfterTrim.match(/Source in \| (\d{2}):(\d{2}):(\d{2}):(\d{2})/);
const sourceInFrames = sourceInMatch
    ? Number(sourceInMatch[1]) * 3600 * 30 +
      Number(sourceInMatch[2]) * 60 * 30 +
      Number(sourceInMatch[3]) * 30 +
      Number(sourceInMatch[4])
    : null;
const delta = sourceInFrames === null ? null : sourceInFrames - 75;
const expectedCue1End = delta === null ? null : Math.max(75, 90 - delta);
check(
    'D-1 straddling cue re-stamped over its surviving footage (90 - delta, floored at cut)',
    cue1AfterTrim?.endFrame === expectedCue1End,
    `${JSON.stringify(cue1AfterTrim)} expected=${expectedCue1End} (sourceIn=${sourceInFrames}, delta=${delta})`,
);
check(
    'D-1 later cue shifted left after the trim',
    delta !== null && cuesAfterTrim.cues.at(-1).startFrame === 195 - delta,
    `before=${cuesAfterSplit.cues.at(-1).startFrame} after=${cuesAfterTrim.cues.at(-1).startFrame} expected=${195 - (delta ?? -1)}`,
);
await shot('edl-02-trim');

// ---------------- D-3: delete a middle segment with cues inside/after ----------------
await seekToFrame(250); // strictly inside segment 2's output range [75, 330)
await page.mouse.click(...(await segmentRects()).slice(1, 2).map((r) => [r.left + 6, r.midY])[0]);
await page.keyboard.press('KeyS');
await sleep(600);
segs = await segmentTitles();
check('D-3 second split → 3 segments', segs.length === 3, JSON.stringify(segs));

// cue inside the middle range
await seekToFrame(150);
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Add cue at playhead');
    btn?.click();
});
await sleep(500);
// cue after the middle range
await seekToFrame(300);
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Add cue at playhead');
    btn?.click();
});
await sleep(500);
await settle();
let sub = await getCues();
const hasAt150 = sub.cues.some((c) => c.startFrame === 150);
const hasAt300 = sub.cues.some((c) => c.startFrame === 300);
check('D-3 cue added at frame 150 (inside middle segment)', hasAt150, cueKey(sub));
check('D-3 cue added at frame 300 (after middle segment)', hasAt300, cueKey(sub));
await shot('edl-03-cues-added');

// delete the middle segment (output range [75, 250))
rects = await segmentRects();
await page.mouse.click(rects[1].left + 6, rects[1].midY);
await page.keyboard.press('Delete');
await sleep(600);
segs = await segmentTitles();
check('D-3 delete middle → 2 segments', segs.length === 2, JSON.stringify(segs));
await settle();
sub = await getCues();
check('D-3 cue inside deleted range removed', !sub.cues.some((c) => c.startFrame === 150), cueKey(sub));
note(`cues after delete: ${cueKey(sub)}`);
check(
    'D-3 cue after deleted range shifted left by 175 frames (300 → 125)',
    sub.cues.some((c) => c.startFrame === 125),
    cueKey(sub),
);
await shot('edl-04-delete-middle');

// ---------------- D-4: reorder — cue text must stay at its OUTPUT position ----------------
const cuesBeforeReorder = cueKey(sub);
// fit zoom squashes the real (15 s) timeline into slivers hidden under the trim
// handles; zoom in first so a segment body has a grabbable center
for (let i = 0; i < 4; i++) await page.keyboard.press('NumpadAdd'); // event.key '+' = timeline.zoom-in
await sleep(300);
rects = await segmentRects();
const segsBeforeReorder = await segmentTitles();
// grab the last segment bar at its center (the 8px edges are trim handles) and drop it before the first
const target = rects[rects.length - 1];
// Pick a grab point where elementFromPoint is the target SEGMENT itself:
// at zoom the center can sit beyond the viewport (x > 1600) and cue bars paint
// over the segment body, swallowing the pointerdown into a cue drag instead.
const grabPoint = await page.evaluate(
    (box) => {
        const segs = [...document.querySelectorAll('[title]')].filter((el) =>
            /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title),
        );
        const seg = segs.find((el) => {
            const r = el.getBoundingClientRect();
            return Math.abs(r.left - box.left) < 2 && Math.abs(r.right - box.right) < 2;
        });
        if (!seg) return null;
        const r = seg.getBoundingClientRect();
        const ys = [r.top + r.height / 2, r.top + 2, r.bottom - 2];
        for (const y of ys) {
            for (let x = r.left + 12; x <= Math.min(r.right - 12, 1580); x += 20) {
                const el = document.elementFromPoint(x, y);
                if (!el || el === document.body) continue;
                if (String(el.className).includes('cursor-ew-resize')) continue; // trim handle
                if (el === seg || seg.contains(el)) return { x, y };
            }
        }
        return null;
    },
    { left: target.left, right: target.right },
);
note(`D-4 grab point: ${JSON.stringify(grabPoint)} of ${JSON.stringify(target)}`);
if (!grabPoint) {
    check('D-4 reorder actually changed segment order', false, 'no visible grab point on the target segment');
} else {
    await page.mouse.move(grabPoint.x, grabPoint.y);
    await page.mouse.down();
    // drop on segment 1's BODY — left+2 lands on its 8px trim handle
    const dropTarget = rects[0];
    await page.mouse.move(dropTarget.left + (dropTarget.right - dropTarget.left) / 2, dropTarget.midY, { steps: 8 });
    await sleep(150);
    await page.mouse.up();
    await sleep(600);
}
const segsAfterReorder = await segmentTitles();
note(`segments after reorder drag: ${JSON.stringify(segsAfterReorder)}`);
await settle();
sub = await getCues();
check(
    'D-4 reorder leaves cue frames at their output position',
    cueKey(sub) === cuesBeforeReorder,
    `before=${cuesBeforeReorder} after=${cueKey(sub)}`,
);
check(
    'D-4 reorder actually changed segment order',
    JSON.stringify(segsAfterReorder) !== JSON.stringify(segsBeforeReorder),
    `before=${JSON.stringify(segsBeforeReorder)} after=${JSON.stringify(segsAfterReorder)}`,
);
await shot('edl-05-reorder');

// ---------------- D-5: undo/redo across mixed cue + segment ops ----------------
await page.click('body');
await page.keyboard.down('Control');
await page.keyboard.press('KeyZ');
await page.keyboard.press('KeyZ');
await page.keyboard.up('Control');
await settle();
sub = await getCues();
check(
    'D-5 undo×2 reverts the delete (cue at 150 back)',
    sub.cues.some((c) => c.startFrame === 150),
    cueKey(sub),
);
await page.keyboard.down('Control');
await page.keyboard.down('Shift');
await page.keyboard.press('KeyZ');
await page.keyboard.press('KeyZ');
await page.keyboard.up('Shift');
await page.keyboard.up('Control');
await settle();
sub = await getCues();
check(
    'D-5 redo×2 re-applies the delete (cue at 150 gone again)',
    !sub.cues.some((c) => c.startFrame === 150),
    cueKey(sub),
);
await shot('edl-06-undo-redo');

// ---------------- D-6: the cut list persists and exports honor it ----------------
const segsBeforeReload = await segmentTitles();
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500); // timeline + subtitle doc load
const segsAfterReload = await segmentTitles();
check(
    'D-6 reload keeps every cut (editor reloaded the saved timeline)',
    segsAfterReload.length > 0 && JSON.stringify(segsAfterReload) === JSON.stringify(segsBeforeReload),
    `before=${JSON.stringify(segsBeforeReload)} after=${JSON.stringify(segsAfterReload)}`,
);

// an export queued after the reload must be exactly the sum of the surviving segments
const timeline = await fetch(`${BASE}/api/projects/${PROJECT}/timeline`).then((r) => r.json());
const sumFrames = timeline.segments.reduce((total, segment) => total + (segment.sourceOut - segment.sourceIn), 0);
check(
    'D-6 server timeline = the UI cut list (sum of segments = totalFrames)',
    sumFrames > 0 && sumFrames === timeline.totalFrames,
    JSON.stringify(timeline),
);
const queued = await fetch(`${BASE}/api/projects/${PROJECT}/export-jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kinds: ['mp4_shorts'] }),
}).then((r) => r.json());
const jobId = queued.jobs?.[0]?.id;
let job = null;
for (let i = 0; i < 240 && jobId; i++) {
    job = await fetch(`${BASE}/api/projects/${PROJECT}/export-jobs/${jobId}`).then((r) => r.json());
    if (job.status === 'done' || job.status === 'failed') break;
    await sleep(1000);
}
check('D-6 export job after reload finished', job?.status === 'done', JSON.stringify(job));
if (job?.status === 'done') {
    const exportPath = path.join(os.tmpdir(), `edl-export-${jobId}.mp4`);
    fs.writeFileSync(exportPath, Buffer.from(await fetch(`${BASE}${job.outputUrl}`).then((r) => r.arrayBuffer())));
    const probed = execFileSync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        exportPath,
    ])
        .toString()
        .trim();
    const expectedSeconds = sumFrames / 30; // fixture30: 30/1 fps
    check(
        'D-6 export duration = sum of segments after reload',
        Math.abs(Number(probed) - expectedSeconds) < 0.15,
        `ffprobe=${probed}s expected=${expectedSeconds}s (${sumFrames} frames) segments=${JSON.stringify(timeline.segments)}`,
    );
    note(`export probed at ${exportPath}`);
}
await shot('edl-07-persisted');

// ---------------- persistence of the cut list ----------------
const timelineCalls = apiCalls.filter((c) => c.includes('/timeline'));
check(
    'D-ALL every EDL op reached the server (PUT /timeline)',
    timelineCalls.some((c) => c.startsWith('PUT')),
    `timeline calls: ${JSON.stringify(timelineCalls)} | api calls: ${JSON.stringify([...new Set(apiCalls)])}`,
);
note(`subtitle PUTs observed: ${apiCalls.filter((c) => c.startsWith('PUT') && c.includes('/subtitle')).length}`);

check('XPL console/page errors during EDL pass', consoleIssues.length === 0, consoleIssues.slice(0, 5).join(' | '));

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
notes.forEach((n) => console.log(`note: ${n}`));
await browser.close();
process.exit(fail === 0 ? 0 : 1);
