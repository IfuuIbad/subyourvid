// QA gate t_72debd93 — E-4 probe: cue drag precision on a non-30 fps project.
// TimelinePanel is handed a hard-coded 30 fps while the document (and every
// other surface) uses the project's real fps, so dragging a cue by exactly one
// second of pixels must land on frame 75 in a 25 fps project (and 80 in 30 fps).
// Run: node docs/qa/probes/qa_gate_fps.mjs
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-core-flow');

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

async function resetCues(projectId) {
    const fresh = await fetch(`${BASE}/api/projects/${projectId}/subtitle`).then((r) => r.json());
    await fetch(`${BASE}/api/projects/${projectId}/subtitle`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            version: fresh.version,
            fps: fresh.fps,
            cues: [{ id: 1, startFrame: 50, endFrame: 80, text: 'DRAG TEST' }],
        }),
    });
    return fresh.fps;
}

async function dragOneSecond(browser, projectId) {
    const page = await browser.newPage();
    const consoleIssues = [];
    page.on('pageerror', (e) => consoleIssues.push(e.message));
    await page.evaluateOnNewDocument(() => {
        window.localStorage.setItem('subyourvid.locale', 'en');
    });
    await page.setViewport({ width: 1600, height: 1000 });
    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);

    const before = await fetch(`${BASE}/api/projects/${projectId}/subtitle`).then((r) => r.json());
    // zoom in so one pixel is a fraction of a frame (fit zoom is too coarse)
    for (let i = 0; i < 8; i++) {
        await page.keyboard.down('Control');
        await page.keyboard.press('Equal');
        await page.keyboard.up('Control');
    }
    await sleep(500);
    const zoom = await page.evaluate(() => Number(document.querySelector('input[type=range]')?.value ?? 0));
    const rect = await page.evaluate(() => {
        const cue = [...document.querySelectorAll('[title]')].find(
            (el) => /–/.test(el.title ?? '') && !/^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title),
        );
        if (!cue) return null;
        const r = cue.getBoundingClientRect();
        return { left: r.left, right: r.right, midY: r.top + r.height / 2, title: cue.title };
    });
    if (!rect || !zoom) {
        await page.close();
        return { error: `zoom=${zoom} rect=${JSON.stringify(rect)}` };
    }
    const grabX = rect.left + 24; // cue bars clip at the timeline panel edge: grab near the left so the press lands on the cue itself
    await page.mouse.move(grabX, rect.midY);
    await page.mouse.down();
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
        await page.mouse.move(grabX + (zoom * i) / steps, rect.midY);
        await sleep(30);
    }
    await page.mouse.up();
    await sleep(1600); // debounced autosave
    const after = await fetch(`${BASE}/api/projects/${projectId}/subtitle`).then((r) => r.json());
    await page.screenshot({ path: path.join(SHOTS, `fps-drag-${projectId}.png`) });
    await page.close();
    return { before: before.cues[0], after: after.cues[0], zoom, rect, consoleIssues };
}

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
process.on('uncaughtException', async (error) => {
    console.error(error);
    await browser.close().catch(() => {});
    process.exit(2);
});

// --- 25 fps project: one second of drag must move 25 frames ---
const fps25 = await resetCues('10');
note(`project 10 document fps: ${JSON.stringify(fps25)}`);
const drag25 = await dragOneSecond(browser, '10');
note(`25fps drag: ${JSON.stringify(drag25)}`);
check(
    'E-4 drag by 1 s on a 25 fps project lands on frame 75 (50 + 25)',
    drag25.after?.startFrame === 75,
    `startFrame ${drag25.before?.startFrame} -> ${drag25.after?.startFrame} (zoom=${drag25.zoom}px/s)`,
);
check(
    'E-4 cue length preserved by the drag (30 frames)',
    drag25.after ? drag25.after.endFrame - drag25.after.startFrame === 30 : false,
    drag25.after ? `length=${drag25.after.endFrame - drag25.after.startFrame}` : 'no cue',
);

// --- 30 fps control ---
const fps30 = await resetCues('8');
note(`project 8 document fps: ${JSON.stringify(fps30)}`);
const drag30 = await dragOneSecond(browser, '8');
note(`30fps drag control: ${JSON.stringify(drag30)}`);
check(
    'E-4 control: drag by 1 s on a 30 fps project lands on frame 80 (50 + 30)',
    drag30.after?.startFrame === 80,
    `startFrame ${drag30.before?.startFrame} -> ${drag30.after?.startFrame} (zoom=${drag30.zoom}px/s)`,
);

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
notes.forEach((n) => console.log(`note: ${n}`));
await browser.close();
process.exit(fail === 0 ? 0 : 1);
