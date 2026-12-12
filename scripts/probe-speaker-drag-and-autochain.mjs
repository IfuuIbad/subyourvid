// Screenshot + behavior evidence for t_789d0c4a (speaker auto-assign flow):
//   1. Drag a cue bar vertically from one speaker row onto another: the drop
//      target row highlights (data-drop-active), the cue lands under the new
//      speaker, and its timing is untouched (timing-preservation). Ctrl+Z
//      restores the speaker in one undo entry. Dropping on the 'Tanpa
//      pembicara' row clears the speaker.
//   2. The 'Tarik ke baris pembicara atau pakai Alt+S' discoverability hint
//      shows on an unlabeled cue under mode Manual, and hides in Otomatis.
//   3. The Otomatis/Manual toggle in the Pembicara menu persists across
//      closing and reopening the menu (the auto-chain reads this).
//
// Honest gap: this probe does NOT exercise the transcribe-accept -> diarize
// auto-chain end to end (card item 1) — that needs a real whisper model and a
// real diarize run, which isn't a UI probe's job. That path is covered by the
// vitest matrix in resources/js/lib/transcribe.test.ts ('auto-chain trigger
// matrix (mode x completion)') and the chained-enqueue feature test in
// tests/project_diarizations.rs ('the_transcribe_auto_chain_enqueues_the_diarize_job').
//
// Run: node scripts/probe-speaker-drag-and-autochain.mjs
// Needs the app on 127.0.0.1:8000 and %TEMP%\syv-qa\fixture30.mp4.
// Screenshots land in %TEMP%\hermes-shots\speaker-rows\.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8000';
const FIXTURE = path.join(os.tmpdir(), 'syv-qa', 'fixture30.mp4');
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'speaker-rows');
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
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'id');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });

// ---- setup: upload -> editor, seed 2 speakers + 3 cues (one unlabeled) ----
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(800);
const input = await page.$('input[type=file]');
await input.uploadFile(FIXTURE);
await page.waitForFunction(() => /\/editor\?project=\d+/.test(location.href), { timeout: 60000 });
const projectId = Number(new URLSearchParams(page.url().split('?')[1]).get('project'));
await sleep(2500);
check('setup: upload lands in the editor', projectId > 0, `project=${projectId}`);

const seeded = await page.evaluate(async (id) => {
    const url = `/api/projects/${id}/subtitle`;
    const current = await fetch(url).then((r) => r.json());
    const project = await fetch(`/api/projects/${id}`).then((r) => r.json());
    const D = project.durationFrames;
    const at = (pct) => Math.round(D * pct);
    const doc = {
        version: current.version ?? 1,
        fps: current.fps,
        speakers: [
            { id: 1, name: 'Pembicara A', color: '#60a5fa' },
            { id: 2, name: 'Pembicara B', color: '#f472b6' },
        ],
        cues: [
            { id: 1, startFrame: at(0.05), endFrame: at(0.15), text: 'satu', speakerId: 1 },
            { id: 2, startFrame: at(0.2), endFrame: at(0.3), text: 'dua', speakerId: 2 },
            { id: 3, startFrame: at(0.4), endFrame: at(0.5), text: 'tiga' },
        ],
    };
    const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
    });
    return { ok: res.ok, cues: doc.cues };
}, projectId);
check(
    'setup: 2-speaker / 3-cue doc seeded',
    seeded.ok,
    JSON.stringify(seeded.cues?.map((c) => [c.id, c.startFrame, c.endFrame])),
);
await page.reload({ waitUntil: 'networkidle2' });
await sleep(2500);
const cue1 = seeded.cues[0];
const readCue = (id) =>
    page.evaluate(
        (pid, cid) => {
            return fetch(`/api/projects/${pid}/subtitle`)
                .then((r) => r.json())
                .then((doc) => doc.cues.find((c) => c.id === cid) ?? null);
        },
        projectId,
        id,
    );

// ---- 1. discoverability hint on the unlabeled cue (mode Manual) ----
const hint = await page.$('[data-speaker-hint="3"]');
check('hint renders on the unlabeled cue in Manual mode', Boolean(hint));
if (hint) await hint.scrollIntoViewIfNeeded();
await sleep(200);
await shot('probe-speaker-hint.png');

// ---- 2. drag cue 1 from Pembicara A row onto Pembicara B row ----
const bar = await page.$('[data-cue-bar="1"]');
const startBox = await bar.boundingBox();
const track2 = await page.$('[data-speaker-track="speaker-2"]');
const trackBox = await track2.boundingBox();
check('setup: cue bar and target row visible', Boolean(startBox) && Boolean(trackBox));
await shot('probe-drag-before.png');

const startX = startBox.x + startBox.width / 2;
const startY = startBox.y + startBox.height / 2;
const targetY = trackBox.y + trackBox.height / 2;
await page.mouse.move(startX, startY);
await page.mouse.down();
await page.mouse.move(startX, targetY, { steps: 12 }); // same X: timing must not move
await sleep(150);
const dropActive = await page.evaluate(() =>
    document.querySelector('[data-speaker-track="speaker-2"]')?.getAttribute('data-drop-active'),
);
check(
    'mid-drag: target row highlights as a valid drop target',
    dropActive === 'true',
    `data-drop-active=${dropActive}`,
);
await shot('probe-drag-hover.png');
await page.mouse.up();
await sleep(1500);

const moved = await readCue(1);
check(
    'drop reassigns the speaker and leaves timing untouched',
    moved?.speakerId === 2 && moved.startFrame === cue1.startFrame && moved.endFrame === cue1.endFrame,
    `speaker=${moved?.speakerId} timing=[${moved?.startFrame},${moved?.endFrame}) want=[${cue1.startFrame},${cue1.endFrame})`,
);
await shot('probe-drag-after.png');

// ---- 3. undo restores the speaker in one entry ----
await page.keyboard.down('Control');
await page.keyboard.press('KeyZ');
await page.keyboard.up('Control');
await sleep(1500);
const undone = await readCue(1);
check('Ctrl+Z restores the original speaker', undone?.speakerId === 1, `speaker=${undone?.speakerId}`);

// ---- 4. drop on 'Tanpa pembicara' row clears the speaker ----
const bar2 = await page.$('[data-cue-bar="1"]');
const startBox2 = await bar2.boundingBox();
const unassigned = await page.$('[data-speaker-track="unassigned"]');
const unassignedBox = await unassigned.boundingBox();
await page.mouse.move(startBox2.x + startBox2.width / 2, startBox2.y + startBox2.height / 2);
await page.mouse.down();
await page.mouse.move(startBox2.x + startBox2.width / 2, unassignedBox.y + unassignedBox.height / 2, { steps: 12 });
await page.mouse.up();
await sleep(1500);
const cleared = await readCue(1);
check('drop on Tanpa pembicara clears the speaker', cleared?.speakerId == null, `speaker=${cleared?.speakerId}`);
await shot('probe-drag-unassigned.png');

// ---- 5. detection mode persists across closing the Pembicara menu ----
await page.click('[data-speakers-open]');
await sleep(400);
await page.click('[data-detect-mode="auto"]');
await sleep(200);
await shot('probe-detect-mode-auto.png');
await page.click('[data-speakers-close]');
await sleep(300);
check('mode Otomatis hides the Manual hint', (await page.$('[data-speaker-hint="3"]')) === null);
await page.click('[data-speakers-open]');
await sleep(400);
const pressed = await page.evaluate(() =>
    document.querySelector('[data-detect-mode="auto"]')?.getAttribute('aria-pressed'),
);
check('Otomatis survives closing and reopening the menu', pressed === 'true', `aria-pressed=${pressed}`);
await shot('probe-detect-mode-persist.png');

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (failures.length) {
    console.log(failures.map((f) => ` - ${f}`).join('\n'));
    process.exitCode = 1;
}
