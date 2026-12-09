// QA gate t_72debd93 — probe 3: export dialog (subtitle downloads + both burn
// layouts with live progress, history and download), plus empty-state checks.
// Run: node docs/qa/probes/qa_gate_export.mjs [projectId]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const PROJECT = process.argv[2] || '8';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-core-flow');
const DOWNLOADS = path.join(os.tmpdir(), 'syv-qa-downloads');
fs.mkdirSync(SHOTS, { recursive: true });
fs.rmSync(DOWNLOADS, { recursive: true, force: true });
fs.mkdirSync(DOWNLOADS, { recursive: true });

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
const shot = async (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });

// --- reset the subtitle document to two known cues with visible text ---
const fresh = await fetch(`${BASE}/api/projects/${PROJECT}/subtitle`).then((r) => r.json());
await fetch(`${BASE}/api/projects/${PROJECT}/subtitle`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        version: fresh.version,
        fps: fresh.fps,
        cues: [
            { id: 1, startFrame: 60, endFrame: 90, text: 'BURN TEST LINE ONE' },
            { id: 2, startFrame: 195, endFrame: 300, text: 'BURN TEST LINE TWO' },
        ],
    }),
});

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
page.on('console', (msg) => {
    if (msg.type() === 'error') consoleIssues.push(`console.error: ${msg.text()}`);
});
page.on('pageerror', (error) => consoleIssues.push(`pageerror: ${error.message}`));
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });

const clickButton = async (label) =>
    page.evaluate((wanted) => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === wanted);
        if (btn) btn.click();
        return Boolean(btn);
    }, label);
const dialogText = () => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '(no dialog)');

await page.goto(`${BASE}/editor?project=${PROJECT}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);

// --- open the export dialog (Ctrl+E) ---
await page.click('body');
await page.keyboard.down('Control');
await page.keyboard.press('KeyE');
await page.keyboard.up('Control');
await sleep(800);
let dialog = await dialogText();
check('X-5 export dialog opens on Ctrl+E', /Export/.test(dialog), dialog.slice(0, 120));
check(
    'X-5 subtitle download links offered (SRT/VTT/ASS)',
    (dialog.match(/Download (SRT|VTT|ASS)/g) ?? []).length === 3,
    dialog.slice(0, 300),
);
await shot('export-01-dialog');

// --- subtitle file downloads ---
const subtitleResults = await page.evaluate(async (projectId) => {
    const out = [];
    for (const format of ['srt', 'vtt', 'ass']) {
        const response = await fetch(`/api/projects/${projectId}/export?format=${format}`);
        const text = await response.text();
        out.push({ format, status: response.status, head: text.slice(0, 120).replace(/\n/g, '\\n') });
    }
    return out;
}, PROJECT);
for (const result of subtitleResults) {
    check(
        `X-5 ${result.format.toUpperCase()} download returns 200 with content`,
        result.status === 200 && result.head.length > 0,
        JSON.stringify(result),
    );
}
note(`SRT head: ${subtitleResults[0].head}`);

// --- video tab: both layouts ---
await page.evaluate(() => {
    const tab = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Video (MP4)');
    tab?.click();
});
await sleep(500);
dialog = await dialogText();
// the history lives in the video tabpanel; innerText excludes the hidden one
check('X-5 empty history state shown (video tab)', /No exports yet\./.test(dialog), dialog.slice(0, 300));
check(
    'X-1/X-2 both layout cards listed with dimensions',
    dialog.includes('Landscape 16:9') &&
        dialog.includes('1920 × 1080') &&
        dialog.includes('Shorts 9:16') &&
        dialog.includes('1080 × 1920'),
    dialog.slice(0, 400),
);
const startDisabledBefore = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start export');
    return btn?.disabled ?? null;
});
// spec: both layouts are PRE-SELECTED by default, so Start is enabled; only
// unchecking every layout must disable it (the old assertion had this inverted)
check(
    'X-1 Start enabled with the default (both layouts pre-selected)',
    startDisabledBefore === false,
    String(startDisabledBefore),
);
await shot('export-02-video-tab');

// uncheck every layout → Start disabled + hint
for (const label of ['Shorts 9:16', 'Landscape 16:9']) {
    await page.evaluate((wanted) => {
        const box = [...document.querySelectorAll('input[type=checkbox]')].find(
            (el) => el.getAttribute('aria-label') === wanted,
        );
        if (box?.checked) box.click();
    }, label);
}
await sleep(300);
const startDisabledAllOff = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start export');
    return btn?.disabled ?? null;
});
const hintShown = /Select at least one layout\./.test(await dialogText());
check(
    'X-1 unchecking every layout disables Start + shows the hint',
    startDisabledAllOff === true && hintShown,
    `disabled=${startDisabledAllOff} hint=${hintShown}`,
);

for (const label of ['Shorts 9:16', 'Landscape 16:9']) {
    await page.evaluate((wanted) => {
        const box = [...document.querySelectorAll('input[type=checkbox]')].find(
            (el) => el.getAttribute('aria-label') === wanted,
        );
        if (box && !box.checked) box.click();
    }, label);
}
await sleep(300);
const startEnabledAgain = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start export');
    return btn?.disabled ?? null;
});
check('X-1 re-selecting layouts re-enables Start', startEnabledAgain === false, String(startEnabledAgain));
await clickButton('Start export');

// --- poll until both jobs finish ---
let sawProgress = false;
let finished = false;
let dialogDuringRun = '';
for (let i = 0; i < 240; i++) {
    const text = await dialogText();
    if (!sawProgress && /Exporting…|Queued…/.test(text)) {
        sawProgress = true;
        dialogDuringRun = text;
        await shot('export-03-running');
    }
    const ready = (text.match(/Ready/g) ?? []).length;
    const failed = (text.match(/Export failed/g) ?? []).length;
    if (ready >= 2 || failed >= 1 || (ready >= 1 && failed >= 1)) {
        finished = true;
        break;
    }
    await sleep(1000);
}
dialog = await dialogText();
check('X-1/X-2 export jobs reached a terminal state', finished, dialog.replace(/\n/g, ' | ').slice(0, 500));
check('X-1 progress state was observable', sawProgress, dialogDuringRun.replace(/\n/g, ' | ').slice(0, 200));
check('X-1/X-2 no export job failed', !/Export failed/.test(dialog), dialog.replace(/\n/g, ' | ').slice(0, 400));
await shot('export-04-done');

// --- download button produces a file ---
const downloadHref = await page.evaluate(() => {
    const link = [...document.querySelectorAll('[role=dialog] a')].find((a) => a.textContent.trim() === 'Download');
    return link?.getAttribute('href') ?? null;
});
note(`download href: ${downloadHref}`);
if (downloadHref) {
    await page.evaluate(() => {
        const link = [...document.querySelectorAll('[role=dialog] a')].find((a) => a.textContent.trim() === 'Download');
        link?.click();
    });
    let downloaded = false;
    for (let i = 0; i < 30 && !downloaded; i++) {
        await sleep(500);
        downloaded = fs.readdirSync(DOWNLOADS).some((f) => fs.statSync(path.join(DOWNLOADS, f)).size > 0);
    }
    const files = fs.readdirSync(DOWNLOADS).map((f) => `${f}:${fs.statSync(path.join(DOWNLOADS, f)).size}`);
    check('X-5 Download button saves a file', downloaded, JSON.stringify(files));
    note(`downloads: ${JSON.stringify(files)} -> ${DOWNLOADS}`);
} else {
    check('X-5 Download button saves a file', false, 'no Download link in the job list');
}

check('XPL console/page errors during export pass', consoleIssues.length === 0, consoleIssues.slice(0, 5).join(' | '));

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
notes.forEach((n) => console.log(`note: ${n}`));
await browser.close();
process.exit(fail === 0 ? 0 : 1);
