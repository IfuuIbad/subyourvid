// t_d3f672a4: subtitle source import — .srt/.ass/.prproj preview dialog shows
// count + first lines before apply, apply replaces the document cues, and
// garbage .prproj input fails honestly with the bilingual gzip error.
// Pure UI state, seeded via the subtitle API. Run from repo root (server on :8000):
//   node docs/qa/probes/qa_gate_subtitle_import.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.PROBE_BASE ?? 'http://127.0.0.1:8000';
const OUT = path.join(process.cwd(), 'docs', 'screenshots', 'subtitle-import');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => {
    results.push(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
    console.log(results[results.length - 1]);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
const dialogText = (page) => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'syv-import-'));
const srtFixture = path.join(tmp, 'import-sample.srt');
fs.writeFileSync(
    srtFixture,
    '1\n00:00:00,500 --> 00:00:02,000\nHalo dari SRT\n\n2\n00:00:02,500 --> 00:00:04,000\nBaris kedua SRT\n\n',
);
const assFixture = path.join(tmp, 'import-sample.ass');
fs.writeFileSync(
    assFixture,
    '[Script Info]\nTitle: probe\n\n[Events]\n' +
        'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' +
        'Dialogue: 0,0:00:00.00,0:00:01.50,Default,,0,0,0,,{\\an7}Halo dari ASS\n',
);
const prprojFixture = path.join(tmp, 'import-sample.prproj');
fs.writeFileSync(prprojFixture, zlib.gzipSync(fs.readFileSync('tests/fixtures/prproj-captions.xml')));
const garbageFixture = path.join(tmp, 'broken.prproj');
fs.writeFileSync(garbageFixture, 'this is not gzip');

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});

try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000 });
    await page.evaluateOnNewDocument(() => {
        window.localStorage.setItem('subyourvid.locale', 'en');
        window.localStorage.setItem('subyourvid.theme', 'light');
    });

    // ---- open an existing project in the editor ----
    const list = await fetch(`${BASE}/api/projects`).then((r) => r.json());
    const projects = Array.isArray(list) ? list : (list.projects ?? []);
    const projectId = projects[0]?.id ?? 1;
    await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    ok('setup: editor open', /\/editor\?project=\d+/.test(page.url()), page.url());

    const seeded = await page.evaluate(async (id) => {
        const url = `/api/projects/${id}/subtitle`;
        const current = await fetch(url).then((r) => r.json());
        const doc = {
            version: current.version ?? 1,
            fps: current.fps,
            cues: [{ id: 1, startFrame: 30, endFrame: 90, text: 'cue lama diganti' }],
        };
        const res = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doc),
        });
        return { ok: res.ok };
    }, projectId);
    ok('setup: cue seeded via PUT /subtitle', seeded.ok);
    await page.reload({ waitUntil: 'networkidle2' });
    await sleep(2500);

    // ---- .srt import: preview (count + first lines) then apply replaces cues ----
    const importInput = await page.$('[data-template-import]');
    await importInput.uploadFile(srtFixture);
    await page.waitForSelector('[role="dialog"][aria-label="Import subtitles"]', { timeout: 10000 });
    await sleep(300);
    const srtText = await dialogText(page);
    ok('srt preview shows the cue count', srtText.includes('2 cues'), srtText.slice(0, 120));
    ok('srt preview shows the first lines', srtText.includes('Halo dari SRT') && srtText.includes('Baris kedua SRT'));
    ok('srt preview warns the document gets replaced', srtText.includes('replaces every existing cue'));
    await shot(page, 'import-dialog-srt');
    await page.click('[data-import-cues-apply]');
    await sleep(400);
    ok('srt apply closes the dialog', (await page.$('[role="dialog"]')) === null);
    const bodyText = await page.evaluate(() => document.body.innerText);
    ok('srt apply replaces the cues', bodyText.includes('Halo dari SRT') && !bodyText.includes('cue lama diganti'));
    await shot(page, 'after-import-srt');

    // ---- .ass import keeps basic alignment and reports the count ----
    const importInput2 = await page.$('[data-template-import]');
    await importInput2.uploadFile(assFixture);
    await page.waitForSelector('[role="dialog"][aria-label="Import subtitles"]', { timeout: 10000 });
    await sleep(300);
    const assText = await dialogText(page);
    ok('ass preview shows the cue count and line', assText.includes('1 cues') && assText.includes('Halo dari ASS'));
    await shot(page, 'import-dialog-ass');
    await page.click('[data-import-cues-cancel]');
    await sleep(200);

    // ---- .prproj import: fixture extracts text + timing ----
    const importInput3 = await page.$('[data-template-import]');
    await importInput3.uploadFile(prprojFixture);
    await page.waitForSelector('[role="dialog"][aria-label="Import subtitles"]', { timeout: 10000 });
    await sleep(300);
    const prText = await dialogText(page);
    ok('prproj preview shows the cue count', prText.includes('2 cues'), prText.slice(0, 120));
    ok('prproj preview shows extracted text', prText.includes('Halo dari Premiere'));
    await shot(page, 'import-dialog-prproj');
    await page.click('[data-import-cues-cancel]');
    await sleep(200);

    // ---- garbage .prproj: honest bilingual error, no fake success ----
    const importInput4 = await page.$('[data-template-import]');
    await importInput4.uploadFile(garbageFixture);
    await page.waitForSelector('[role="dialog"][aria-label="Import subtitles"]', { timeout: 10000 });
    await sleep(300);
    const errorText = await dialogText(page);
    ok(
        'garbage prproj shows the honest gzip error',
        errorText.includes('Not a gzip-compressed Premiere project'),
        errorText.slice(0, 160),
    );
    ok('garbage error has no apply button', (await page.$('[data-import-cues-apply]')) === null);
    await shot(page, 'import-dialog-error');

    await page.close();
} finally {
    fs.writeFileSync(path.join(OUT, 'results.txt'), results.join('\n') + '\n');
    await browser.close();
}

const failed = results.filter((line) => line.startsWith('FAIL')).length;
console.log(`DONE ${results.length - failed}/${results.length} passed`);
process.exit(failed === 0 ? 0 : 1);
