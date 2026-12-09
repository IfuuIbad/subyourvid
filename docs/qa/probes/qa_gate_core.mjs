// QA gate t_72debd93 — core flow probe 1 (RE-RUN after the 7 bug fixes): upload
// (UI), probe display, auto-subtitle with the REAL whisper-cli + ggml-small
// (no stub, no placeholder model), per-frame edit persistence, per-cue style
// persistence, frame stepping, failure+retry (real binary made to fail by
// corrupting the model file), refresh mid-run.
// Run: node docs/qa/probes/qa_gate_core.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
// speech fixture (TTS 3 sentences over a solid 640x360/30fps/15s clip) so the
// real whisper has something to transcribe — the sine-only fixture yields no text
const FIXTURE = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\syv-qa\\fixture30speech.mp4';
const MODEL = 'F:\\projects\\subyourvid\\storage\\app\\models\\ggml-small.bin';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-core-flow');
fs.mkdirSync(SHOTS, { recursive: true });
// environment prep: real model moved aside for the missing-model case (restored
// for the full run — this gate exercises the real whisper-cli, never a placeholder)
fs.rmSync(MODEL + '.bak', { force: true });
fs.rmSync(MODEL + '.real', { force: true });
if (fs.existsSync(MODEL)) fs.renameSync(MODEL, MODEL + '.bak');
const restoreModel = () => {
    if (fs.existsSync(MODEL + '.real')) {
        fs.rmSync(MODEL, { force: true });
        fs.renameSync(MODEL + '.real', MODEL);
    }
    if (fs.existsSync(MODEL + '.bak')) {
        fs.rmSync(MODEL, { force: true });
        fs.renameSync(MODEL + '.bak', MODEL);
    }
};
process.on('exit', restoreModel);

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
page.on('console', (msg) => {
    if (msg.type() === 'error') consoleIssues.push(`console.error: ${msg.text()}`);
});
page.on('pageerror', (error) => consoleIssues.push(`pageerror: ${error.message}`));
const badResponses = [];
page.on('response', (r) => {
    if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url()}`);
});
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
    window.localStorage.removeItem('subyourvid.snapshot');
});
await page.setViewport({ width: 1600, height: 1000 });

const body = () => page.evaluate(() => document.body.innerText);
const dialogText = () => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '(no dialog)');
const clickButton = async (label) =>
    page.evaluate((wanted) => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === wanted);
        if (btn) btn.click();
        return Boolean(btn);
    }, label);
const shot = async (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const apiGet = (url) => page.evaluate((u) => fetch(u).then((r) => r.json()), url);

// ---------- 1. upload from the dashboard (UI path) ----------
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(800);
const dashText = await body();
await shot('01-dashboard');
note(`dashboard shows project cards: ${/Product launch|Project /.test(dashText)}`);
const input = await page.$('input[type=file]');
await input.uploadFile(FIXTURE);
let projectId = null;
try {
    await page.waitForFunction(() => /\/editor\?project=\d+/.test(location.href), { timeout: 45000 });
    projectId = Number(new URLSearchParams(page.url().split('?')[1]).get('project'));
} catch {
    /* handled by check below */
}
check('U-1 UI upload → editor with ?project=', projectId !== null, page.url());
await sleep(2000);

// ---------- 2. what the editor actually shows for the uploaded project ----------
const editorState = await page.evaluate(() => {
    const video = document.querySelector('video');
    return {
        header: document.querySelector('header h1, header h2')?.textContent?.trim() ?? '',
        body: document.body.innerText,
        video: video ? { src: video.currentSrc || video.src, duration: video.duration } : null,
    };
});
await shot('02-editor-after-upload');
check(
    'U-4 preview plays the uploaded video (15 s clip)',
    editorState.video && Math.abs(editorState.video.duration - 15) < 0.5,
    `video=${JSON.stringify(editorState.video)}`,
);
const showsProbe =
    /\b640\b/.test(editorState.body) &&
    (/\b30(\.0+)?\s*fps\b/i.test(editorState.body) || /30\/1/.test(editorState.body));
check('U-3 probed fps + dimensions displayed in editor', showsProbe, 'no fps/dimensions found in editor text');
note(`editor header text: "${editorState.header}"`);
note(`timeline ruler total visible: ${editorState.body.includes('3:45') ? '3:45 (mock 225 s)' : 'not 3:45'}`);

// ---------- 3. auto-subtitle dialog: model picker ----------
await clickButton('Auto-subtitle');
await page.waitForSelector('[role=dialog]', { timeout: 10000 });
await sleep(400);
const picker = await page.evaluate(() => {
    const radios = [...document.querySelectorAll('[role=dialog] input[name=whisper-model]')];
    return {
        count: radios.length,
        values: radios.map((r) => r.value),
        checked: radios.find((r) => r.checked)?.value ?? null,
        text: document.querySelector('[role=dialog]').innerText,
    };
});
await shot('03-transcribe-picker');
check('T-1 model picker lists 3 options', picker.count === 3, JSON.stringify(picker.values));
check('T-1 default model is small', picker.checked === 'small', `checked=${picker.checked}`);

// ---------- 4. missing model path ----------
await clickButton('Start transcription');
await sleep(1500);
let phaseText = await body();
for (let i = 0; i < 20 && !/not downloaded yet/.test(phaseText); i++) {
    await sleep(500);
    phaseText = await body();
}
check('T-2 missing-model phase shown', /not downloaded yet/.test(phaseText));
check(
    'T-2 download command offered',
    /cargo run -- model:download small/.test(phaseText),
    phaseText.slice(phaseText.indexOf('Auto-subtitle'), phaseText.indexOf('Auto-subtitle') + 400),
);
await shot('04-transcribe-missing-model');

// ---------- 5. full run: queued → running → review → accept ----------
// restore the REAL model: this re-run must exercise the real whisper-cli
if (fs.existsSync(MODEL + '.bak')) fs.renameSync(MODEL + '.bak', MODEL);
await clickButton('Retry');
let reviewSeen = false;
for (let i = 0; i < 90; i++) {
    const text = await body();
    if (/Review transcript/.test(text)) {
        reviewSeen = true;
        break;
    }
    if (/Transcription failed/.test(text)) {
        note(`transcribe failed during full run: ${dialogText()}`);
        break;
    }
    await sleep(500);
}
check('T-3 run reaches review phase', reviewSeen);
await sleep(500);
await shot('05-transcribe-review');
const review = await page.evaluate(() => {
    const dialog = document.querySelector('[role=dialog]');
    if (!dialog) return null;
    const rows = [...dialog.querySelectorAll('li')];
    return {
        rows: rows.length,
        texts: rows.map((li) => li.querySelector('input[type=text]')?.value ?? ''),
        checked: rows.map((li) => li.querySelector('input[type=checkbox]')?.checked ?? null),
    };
});
check('T-3 review lists 3 rows', review?.rows === 3, JSON.stringify(review));
// edit row 1 text, exclude row 2
if (reviewSeen)
    await page.evaluate(() => {
        const dialog = document.querySelector('[role=dialog]');
        const first = dialog.querySelector('li input[type=text]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(first, 'EDITED FIRST LINE');
        first.dispatchEvent(new Event('input', { bubbles: true }));
        const boxes = [...dialog.querySelectorAll('li input[type=checkbox]')];
        if (boxes[1]) boxes[1].click();
    });
await sleep(300);
await shot('06-transcribe-review-edited');
if (reviewSeen) await clickButton('Accept all');
await sleep(1500);
const afterAccept = await body();
check('T-3 dialog closed after accept', !/Review transcript/.test(afterAccept));
await sleep(1200);
const cueCountText = await page.evaluate(() => {
    const header = [...document.querySelectorAll('section h2')].find((h) => h.textContent.trim() === 'CUES');
    return header?.parentElement?.textContent?.trim() ?? '';
});
note(`cues header after accept: ${cueCountText}`);
let sub = await apiGet(`${BASE}/api/projects/${projectId}/subtitle`);
check(
    'T-3 excluded row not saved',
    (review?.rows ?? 0) > 0 && sub.cues?.length === review.rows - 1,
    `rows=${review?.rows} cues=${JSON.stringify(sub.cues?.map((c) => c.text))}`,
);
check('T-3 edited text saved', sub.cues?.[0]?.text === 'EDITED FIRST LINE', `first=${sub.cues?.[0]?.text}`);
await shot('07-editor-after-accept');

// ---------- 6. per-frame edit precision (E-1) ----------
// select the first cue row, then set In = frame 90 in the timing inspector
await page.evaluate(() => {
    const sections = [...document.querySelectorAll('section')];
    const cues = sections.find((s) => s.querySelector('h2')?.textContent.trim() === 'CUES');
    const row = cues?.querySelectorAll('.border-b')[0];
    if (row) row.click();
});
await sleep(400);
const inField = await page.$('input[aria-label="In"]');
if (inField) {
    await inField.click();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyA');
    await page.keyboard.up('Control');
    await inField.type('60');
    await page.keyboard.press('Enter');
} else {
    check('E-1 timing inspector In field present', false, 'input[aria-label=In] not found');
}
await sleep(1800); // debounced autosave = 800 ms
sub = await apiGet(`${BASE}/api/projects/${projectId}/subtitle`);
check('E-1 cue startFrame persisted as 60', sub.cues?.[0]?.startFrame === 60, JSON.stringify(sub.cues?.[0]));
const inspectorTc = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('section')];
    const timing = sections.find((s) => s.querySelector('h2')?.textContent.trim() === 'TIMING');
    return timing?.innerText ?? '';
});
note(`timing inspector: ${inspectorTc.replace(/\n/g, ' | ')}`);
await shot('08-timing-frame90');

// ---------- 7. frame stepping (E-3) ----------
const frameBefore = await page.evaluate(() => document.body.innerText.match(/frame (\d+)/)?.[1] ?? null);
await page.click('body');
await page.keyboard.press('ArrowRight');
await sleep(400);
const frameAfter = await page.evaluate(() => document.body.innerText.match(/frame (\d+)/)?.[1] ?? null);
check(
    'E-3 ArrowRight advances exactly 1 frame',
    Number(frameAfter) === Number(frameBefore) + 1,
    `${frameBefore} -> ${frameAfter}`,
);
await page.keyboard.press('ArrowLeft');
await sleep(300);
const frameBack = await page.evaluate(() => document.body.innerText.match(/frame (\d+)/)?.[1] ?? null);
check(
    'E-3 ArrowLeft steps back 1 frame',
    Number(frameBack) === Number(frameAfter) - 1,
    `${frameAfter} -> ${frameBack}`,
);

// ---------- 8. per-cue colour persistence (S-1) ----------
await clickButton('This cue only');
await sleep(300);
const colorBefore = await page.evaluate(() => document.querySelector('input[type=color]')?.value ?? null);
await page.evaluate(() => {
    const color = document.querySelector('input[type=color]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(color, '#ff0000');
    color.dispatchEvent(new Event('input', { bubbles: true }));
});
await sleep(300);
const colorSet = await page.evaluate(() => document.querySelector('input[type=color]')?.value ?? null);
await shot('09-cue-color-set');
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2000);
await clickButton('This cue only');
await sleep(300);
const colorAfterReload = await page.evaluate(() => document.querySelector('input[type=color]')?.value ?? null);
const subAfterStyle = await apiGet(`${BASE}/api/projects/${projectId}/subtitle`);
check(
    'S-1 per-cue colour survives reload',
    colorAfterReload === '#ff0000',
    `before=${colorBefore} set=${colorSet} afterReload=${colorAfterReload}`,
);
note(`S-1 server-side cue style field: ${JSON.stringify(subAfterStyle.cues?.[0]?.style ?? null)}`);

// ---------- 9. failed transcribe + retry (T-4) ----------
// make the REAL whisper-cli fail: corrupt the model file (this gate has no
// stub and no sentinel hook — the binary itself must error out)
fs.renameSync(MODEL, MODEL + '.real');
fs.writeFileSync(MODEL, 'not-a-ggml-model');
await clickButton('Auto-subtitle');
await page.waitForSelector('[role=dialog]', { timeout: 10000 });
await sleep(500); // let the re-attach effect settle before clicking
const overT4 = await clickButton('Start over'); // dialog re-attaches to T-3's finished run; back to the picker
await sleep(500); // let the picker render
const startT4 = await clickButton('Start transcription');
note(`T-4 Start over=${overT4} Start transcription=${startT4}`);
let failedSeen = false;
for (let i = 0; i < 60; i++) {
    const text = await body();
    if (/Transcription failed/.test(text)) {
        failedSeen = true;
        break;
    }
    await sleep(500);
}
check('T-4 failed phase with error text', failedSeen);
await shot('10-transcribe-failed');
// retry still fails while the crash persists
await clickButton('Retry');
let stillFailed = false;
for (let i = 0; i < 30; i++) {
    if (/Transcription failed/.test(await body())) {
        stillFailed = true;
        break;
    }
    await sleep(500);
}
check('T-4 retry fails again while CLI crashes', stillFailed);
// clear the crash (restore the real model), retry succeeds
fs.rmSync(MODEL, { force: true });
fs.renameSync(MODEL + '.real', MODEL);
let clickedRetry = false;
for (let i = 0; i < 20 && !clickedRetry; i++) {
    clickedRetry = await clickButton('Retry');
    if (!clickedRetry) await sleep(500);
}
note(`T-4 final retry button clicked: ${clickedRetry}`);
let retriedOk = false;
for (let i = 0; i < 90; i++) {
    if (/Review transcript/.test(await body())) {
        retriedOk = true;
        break;
    }
    await sleep(500);
}
check('T-4 retry succeeds after cause removed', retriedOk);
await shot('11-transcribe-retry-ok');
await clickButton('Cancel');
await sleep(500);

// ---------- 10. refresh mid-transcribe (T-5) ----------
await clickButton('Auto-subtitle');
await page.waitForSelector('[role=dialog]', { timeout: 10000 });
await sleep(500); // let the re-attach effect settle before clicking
const overT5 = await clickButton('Start over'); // dialog re-attaches to T-4's finished run; back to the picker
await sleep(500); // let the picker render
const startT5 = await clickButton('Start transcription');
note(`T-5 Start over=${overT5} Start transcription=${startT5}`);
await sleep(1500); // job should be queued/running by now
const _midState = await body();
const midDialog = await dialogText();
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
const afterReload = await body();
const reopenable = await clickButton('Auto-subtitle');
await sleep(800);
const reopened = await page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '');
check('T-5 reload does not crash the editor', !/Something went wrong|500/.test(afterReload));
check(
    'T-5 dialog re-attaches to the job instead of resetting to the picker',
    /Queued…|Transcribing…|Review transcript/.test(reopened),
    reopened.split('\n').slice(0, 4).join(' | '),
);
const startClickable = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('[role=dialog] button')].find(
        (b) => b.textContent.trim() === 'Start transcription',
    );
    return Boolean(btn && !btn.disabled);
});
check('T-5 Start is not clickable while the job is active (no duplicate queue)', !startClickable);
note(`T-5 dialog state after reload: ${reopened.split('\n').slice(0, 4).join(' | ')}`);
note(`T-5 dialog while refreshing: ${midDialog.replace(/\n/g, ' | ').slice(0, 200)}`);
// the re-attached dialog must reach review on its own once the run finishes
let reattachedReview = false;
for (let i = 0; i < 150; i++) {
    // real whisper run: allow up to 75 s
    if (/Review transcript/.test(await dialogText())) {
        reattachedReview = true;
        break;
    }
    await sleep(500);
}
check('T-5 re-attached dialog reaches review when the run completes', reattachedReview);
if (reopenable) await clickButton('Close');
await sleep(500);
await shot('12-after-refresh');

// ---------- 11. console health ----------
check('XPL-6 no console/page errors', consoleIssues.length === 0, consoleIssues.slice(0, 5).join(' | '));
note(`HTTP >=400 during run: ${badResponses.length ? badResponses.join(' | ') : 'none'}`);

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
notes.forEach((n) => console.log(`note: ${n}`));
console.log(`screenshots: ${SHOTS}`);
// restore the real model if the gate replaced it with the placeholder
restoreModel();
await browser.close();
process.exit(fail === 0 ? 0 : 1);
