// Probe for the "export writes directly into a user-chosen folder" feature:
// folder setting shown in the Export dialog, "Buka folder" as the primary
// action once a video export is done, and a real file landing in the folder.
// Run: node docs/qa/probes/qa_gate_export_folder.mjs [projectId]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const PROJECT = process.argv[2] || '92';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-export-folder');
const EXPORT_DIR = path.join(os.tmpdir(), 'syv-qa-export-folder');
fs.mkdirSync(SHOTS, { recursive: true });
fs.rmSync(EXPORT_DIR, { recursive: true, force: true });
fs.mkdirSync(EXPORT_DIR, { recursive: true });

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

// --- point the app at our own throwaway folder so the proof is isolated ---
const settingsResponse = await fetch(`${BASE}/api/export-settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: EXPORT_DIR }),
}).then((r) => r.json());
check(
    'export folder setting accepts our absolute path',
    settingsResponse.path === EXPORT_DIR && settingsResponse.isDefault === false,
    JSON.stringify(settingsResponse),
);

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
const page = await browser.newPage();
page.on('pageerror', (error) => console.error('pageerror:', error.message));
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'id');
    window.localStorage.setItem('subyourvid.theme', 'dark');
});
await page.setViewport({ width: 1600, height: 1000 });
const shot = (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const dialogText = () => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '(no dialog)');
const clickButton = (label) =>
    page.evaluate((wanted) => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === wanted);
        if (btn) btn.click();
        return Boolean(btn);
    }, label);

await page.goto(`${BASE}/editor?project=${PROJECT}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2000);

// --- open Export, switch to the Video tab, let the folder setting load ---
await page.click('body');
await page.keyboard.down('Control');
await page.keyboard.press('KeyE');
await page.keyboard.up('Control');
await sleep(500);
await clickButton('Video (MP4)');
await sleep(600);

let dialog = await dialogText();
check('folder label and explanation are shown', dialog.includes('Folder hasil export'), dialog.slice(0, 400));
check('the explanation names the configured path', dialog.includes(EXPORT_DIR), dialog.slice(0, 400));
await shot('01-folder-setting-shown');

// --- run one export through to done ---
await clickButton('Mulai ekspor');
let finished = false;
for (let i = 0; i < 180; i++) {
    const text = await dialogText();
    if (/Siap/.test(text) || /Ekspor gagal/.test(text)) {
        finished = true;
        break;
    }
    await sleep(1000);
}
dialog = await dialogText();
check('export reaches a terminal state', finished, dialog.replace(/\n/g, ' | ').slice(0, 400));
check('export did not fail', !/Ekspor gagal/.test(dialog), dialog.replace(/\n/g, ' | ').slice(0, 400));
check('"Buka folder" is offered as the primary action', dialog.includes('Buka folder'), dialog.slice(0, 400));
await shot('02-buka-folder-button');

// --- the file is really sitting in the configured folder already ---
await sleep(300);
const landed = fs.existsSync(EXPORT_DIR) ? fs.readdirSync(EXPORT_DIR) : [];
check(
    'the exported mp4 is already in the configured folder (no download needed)',
    landed.some((f) => f.endsWith('.mp4')),
    JSON.stringify(landed),
);

console.log('\n=== SUMMARY ===');
console.log(`pass=${pass} fail=${fail}`);
console.log(`export dir contents: ${JSON.stringify(landed)} @ ${EXPORT_DIR}`);
failures.forEach((f) => console.log(`FAILED: ${f}`));
await browser.close();
process.exit(fail === 0 ? 0 : 1);
