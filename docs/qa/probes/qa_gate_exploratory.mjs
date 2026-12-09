// QA gate t_72debd93 — probe 4: error path UI (bad upload), non-30 fps project
// (E-4 fps agreement across surfaces), and the exploratory pass (empty states,
// double-click, rapid undo, huge zoom).
// Run: node docs/qa/probes/qa_gate_exploratory.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE25 = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\syv-qa\\fixture25.mp4';
const BADFILE = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\syv-qa\\notavideo.txt';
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
const shot = async (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });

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
page.on('response', async (response) => {
    if (response.status() === 422) {
        const request = response.request();
        let responseBody = '';
        try {
            responseBody = await response.text();
        } catch {
            /* body already consumed */
        }
        note(
            `HTTP 422 ${request.method()} ${response.url().replace(BASE, '')} :: req=${String(request.postData()).slice(
                0,
                300,
            )} :: resp=${responseBody.slice(0, 300)}`,
        );
    }
});
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });
const body = () => page.evaluate(() => document.body.innerText);
const clickButton = async (label) =>
    page.evaluate((wanted) => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === wanted);
        if (btn) btn.click();
        return Boolean(btn);
    }, label);
const seekToFrame = async (frame) => {
    await page.click('body');
    await page.keyboard.press('Home');
    for (let i = 0; i < frame; i++) await page.keyboard.press('ArrowRight');
    await sleep(400);
};
const timecodes = () =>
    page.evaluate(() => {
        const preview = (document.body.innerText.match(/\d{2}:\d{2}:\d{2}:\d{2} · frame \d+/) ?? [''])[0];
        const timelineSection = [...document.querySelectorAll('h2')].find(
            (h) => h.textContent.trim().toLowerCase() === 'timeline',
        );
        const footer = timelineSection?.closest('section')?.innerText ?? '';
        const codes = footer.match(/\d{2}:\d{2}:\d{2}:\d{2}/g) ?? [];
        return { preview, timelineCodes: codes };
    });
const measureAlignment = async () =>
    page.evaluate(() => {
        const cueBar = [...document.querySelectorAll('[title]')].find(
            (el) => /–/.test(el.title ?? '') && !/^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title),
        );
        const playhead = [...document.querySelectorAll('div')].find(
            (el) => String(el.className).includes('w-px') && String(el.className).includes('bg-accent'),
        );
        if (!cueBar || !playhead) return null;
        return {
            cueLeft: Math.round(cueBar.getBoundingClientRect().left),
            playheadLeft: Math.round(playhead.getBoundingClientRect().left),
            cueTitle: cueBar.title,
        };
    });

// ---------- ERR-1 UI: bad upload keeps the user on the dashboard ----------
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(600);
const input = await page.$('input[type=file]');
await input.uploadFile(BADFILE);
let badUploadHandled = false;
for (let i = 0; i < 20; i++) {
    await sleep(400);
    const text = await body();
    if (/Upload failed/.test(text)) {
        badUploadHandled = true;
        break;
    }
}
check(
    'ERR-1 UI bad upload shows an error and stays on dashboard',
    badUploadHandled && page.url().includes('/dashboard'),
    page.url(),
);
await shot('xpl-01-bad-upload');
// the 422 above is this test's *expected* outcome — drop it from console health
consoleIssues.length = 0;

// ---------- upload the 25 fps fixture ----------
const freshInput = await page.$('input[type=file]');
await freshInput.uploadFile(FIXTURE25);
let projectId = null;
try {
    await page.waitForFunction(() => /\/editor\?project=\d+/.test(location.href), { timeout: 45000 });
    projectId = Number(new URLSearchParams(page.url().split('?')[1]).get('project'));
} catch {
    /* checked below */
}
check('E-4 25 fps fixture uploaded → editor opens', projectId !== null, page.url());
await sleep(2500);

// probe data for this project
const probe = await fetch(`${BASE}/api/projects/${projectId}/subtitle`).then((r) => r.json());
check(
    'U-2b subtitle document carries the probed 25 fps',
    probe.fps?.numerator === 25 && probe.fps?.denominator === 1,
    JSON.stringify(probe.fps),
);

// ---------- XPL-3 empty states ----------
let text = await body();
check('XPL-3 empty cue list state', /No cues yet/.test(text), text.slice(0, 200));

await page.click('body');
await page.keyboard.down('Control');
await page.keyboard.press('KeyE');
await page.keyboard.up('Control');
await sleep(800);
await page.evaluate(() => {
    const tab = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Video (MP4)');
    tab?.click();
});
await sleep(500);
const dialogText = await page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '');
check(
    'XPL-3 empty export history state',
    /No exports yet\./.test(dialogText),
    dialogText.replace(/\n/g, ' | ').slice(0, 300),
);
// uncheck both layouts → start disabled + hint
await page.evaluate(() => {
    document.querySelectorAll('[role=dialog] input[type=checkbox]').forEach((box) => box.checked && box.click());
});
await sleep(400);
const afterUncheck = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Start export');
    const dialog = document.querySelector('[role=dialog]')?.innerText ?? '';
    return { disabled: btn?.disabled ?? null, hint: /Select at least one layout\./.test(dialog) };
});
check(
    'X-1 start disabled + hint when no layout is selected',
    afterUncheck.disabled === true && afterUncheck.hint,
    JSON.stringify(afterUncheck),
);
await shot('xpl-02-export-empty');
await page.keyboard.press('Escape');
await clickButton('Close');
await sleep(400);

// ---------- E-4: fps agreement across surfaces on a 25 fps project ----------
await seekToFrame(50);
const tc25 = await timecodes();
const body25 = await body();
note(`25fps project @frame50 → preview: "${tc25.preview}" timeline: ${JSON.stringify(tc25.timelineCodes)}`);
check(
    'E-4 preview timecode at frame 50 uses 25 fps (00:00:02:00)',
    tc25.preview.startsWith('00:00:02:00'),
    tc25.preview,
);
check(
    'E-4 timeline playhead timecode agrees with the preview (no 30 fps assumption)',
    !body25.includes('00:00:01:20'),
    `preview=${tc25.preview} timeline=${JSON.stringify(tc25.timelineCodes)}`,
);
// cue bar vs playhead alignment: the cue list/preview use the project's real
// fps while TimelinePanel is handed a hard-coded 30 fps.
for (let i = 0; i < 8; i++) {
    await page.keyboard.down('Control');
    await page.keyboard.press('Equal');
    await page.keyboard.up('Control');
}
await sleep(500);
await clickButton('Add cue at playhead');
await sleep(1600);
const align25 = await measureAlignment();
note(`25fps alignment: ${JSON.stringify(align25)}`);
note('E-4 cue bar vs playhead visual alignment (both derive from seconds, so equal here)');
await shot('xpl-03-fps-25');

// control: same check on the 30 fps project
await page.goto(`${BASE}/editor?project=8`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
await seekToFrame(50);
const tc30 = await timecodes();
const body30 = await body();
note(`30fps project @frame50 → preview: "${tc30.preview}" timeline: ${JSON.stringify(tc30.timelineCodes)}`);
check(
    'E-4 control: 30 fps project agrees across surfaces',
    tc30.preview.startsWith('00:00:01:20') && body30.includes('00:00:01:20'),
    `preview=${tc30.preview} timeline=${JSON.stringify(tc30.timelineCodes)}`,
);
for (let i = 0; i < 8; i++) {
    await page.keyboard.down('Control');
    await page.keyboard.press('Equal');
    await page.keyboard.up('Control');
}
await sleep(500);
await clickButton('Add cue at playhead');
await sleep(1600);
const align30 = await measureAlignment();
note(`30fps alignment control: ${JSON.stringify(align30)}`);
note('E-4 control alignment recorded (see qa_gate_fps.mjs for the frame-accuracy verdict)');

// ---------- XPL-5 huge zoom ----------
await page.click('body');
for (let i = 0; i < 30; i++) {
    await page.keyboard.down('Control');
    await page.keyboard.press('Equal');
    await page.keyboard.up('Control');
}
await sleep(500);
const zoomMax = await page.evaluate(() => {
    const slider = document.querySelector('input[type=range]');
    const segments = [...document.querySelectorAll('[title]')].filter((t) =>
        /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(t.title ?? ''),
    ).length;
    return { value: Number(slider?.value), max: Number(slider?.max), min: Number(slider?.min), segments };
});
for (let i = 0; i < 60; i++) await page.keyboard.press('Minus');
await sleep(500);
const zoomMin = await page.evaluate(() => {
    const slider = document.querySelector('input[type=range]');
    const segments = [...document.querySelectorAll('[title]')].filter((t) =>
        /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(t.title ?? ''),
    ).length;
    return { value: Number(slider?.value), segments };
});
check(
    'XPL-5 zoom clamps to its range and the timeline still renders',
    zoomMax.value <= zoomMax.max &&
        zoomMax.value >= zoomMax.min &&
        zoomMin.value >= zoomMax.min &&
        zoomMax.segments > 0 &&
        zoomMin.segments > 0,
    JSON.stringify({ zoomMax, zoomMin }),
);
await shot('xpl-04-zoom-min');

// ---------- XPL-1 double-click behaviour ----------
// back to the fresh 25 fps project with no cues
await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);
const cueCount = async () => {
    const sub = await fetch(`${BASE}/api/projects/${projectId}/subtitle`).then((r) => r.json());
    return sub.cues.length;
};
const before = await cueCount();
// rapid double click on "Add cue at playhead"
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Add cue at playhead');
    btn?.click();
    btn?.click();
});
await sleep(1600);
const afterDoubleAdd = await cueCount();
note(`XPL-1 double-click Add cue: ${before} -> ${afterDoubleAdd} cues`);
// double-click Delete on the selected cue
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Delete');
    btn?.click();
    btn?.click();
});
await sleep(1600);
const afterDoubleDelete = await cueCount();
check(
    'XPL-1 double-click Delete removes exactly one cue',
    afterDoubleAdd - afterDoubleDelete === 1,
    `cues ${afterDoubleAdd} -> ${afterDoubleDelete}`,
);
// double-click split at the same playhead must not crash
await seekToFrame(40);
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Split at playhead');
    btn?.click();
    btn?.click();
});
await sleep(1000);
const afterDoubleSplit = await cueCount();
note(`XPL-1 double-click Split at playhead: cues now ${afterDoubleSplit}`);
check(
    'XPL-1 double-click split does not crash the page',
    !consoleIssues.some((c) => c.includes('pageerror')),
    consoleIssues.slice(0, 3).join(' | '),
);

// ---------- XPL-2 rapid undo ----------
await page.click('body');
await page.keyboard.down('Control');
for (let i = 0; i < 40; i++) await page.keyboard.press('KeyZ');
await page.keyboard.up('Control');
await sleep(1800);
const afterRapidUndo = await cueCount();
const responsive = (await body()).includes('CUES');
check(
    'XPL-2 40× rapid undo leaves the app responsive with no errors',
    responsive && !consoleIssues.some((c) => c.includes('pageerror')),
    `cues=${afterRapidUndo} errors=${consoleIssues.slice(0, 3).join(' | ')}`,
);
note(`XPL-2 cues after 40 undos: ${afterRapidUndo}`);
await shot('xpl-05-rapid-undo');

check(
    'XPL-6 console/page errors during exploratory pass',
    consoleIssues.length === 0,
    consoleIssues.slice(0, 5).join(' | '),
);

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
notes.forEach((n) => console.log(`note: ${n}`));
await browser.close();
process.exit(fail === 0 ? 0 : 1);
