// t_7596445b: subtitle template system — built-in packs apply end-to-end,
// .prfpset import maps transform/opacity keyframes with an unmapped report,
// unknown formats fail with the bilingual error, and export -> import round-trips.
// Pure UI state, seeded via the subtitle API. Run from repo root (server on :8000):
//   node docs/qa/probes/qa_gate_templates.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.PROBE_BASE ?? 'http://127.0.0.1:8000';
const FIXTURE = 'tests/fixtures/prfpset-transform.prfpset';
const OUT = path.join(process.cwd(), 'docs', 'screenshots', 'templates');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => {
    results.push(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
    console.log(results[results.length - 1]);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
const dialogText = (page) => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '');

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
        window.localStorage.removeItem('subyourvid.templates');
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
            cues: [{ id: 1, startFrame: 30, endFrame: 90, text: 'halo template' }],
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

    // ---- built-in pack grid ----
    const ids = await page.evaluate(() =>
        [...document.querySelectorAll('[data-template]')].map((el) => el.dataset.template),
    );
    ok(
        'grid renders 4 built-in packs',
        ['clean-pro', 'punchy-shorts', 'karaoke-pop', 'calm-documentary'].every((id) => ids.includes(id)),
        ids.join(','),
    );
    const section = await page.evaluateHandle(() => {
        const heading = [...document.querySelectorAll('h3')].find((h) => h.textContent.trim() === 'Templates');
        return heading?.parentElement;
    });
    await section.asElement().screenshot({ path: path.join(OUT, 'templates-grid.png') });

    // ---- built-in pack applies end-to-end (base scope) ----
    await page.click('[data-template-apply="clean-pro"]');
    await sleep(400);
    const readback = await page.evaluate(() => {
        const size = [...document.querySelectorAll('input[type=number]')].find(
            (i) => i.getAttribute('aria-label') === null && i.min === '8',
        );
        const inSelect = document.querySelector('select[data-transition="in"]');
        const outSelect = document.querySelector('select[data-transition="out"]');
        return { fontSize: size?.value ?? '', inKind: inSelect?.value ?? '', outKind: outSelect?.value ?? '' };
    });
    ok('apply clean-pro: font size becomes 44', readback.fontSize === '44', JSON.stringify(readback));
    ok('apply clean-pro: in/out transitions become fade', readback.inKind === 'fade' && readback.outKind === 'fade');
    await shot(page, 'apply-clean-pro');

    // ---- .prfpset import with preview + unmapped report ----
    const importInput = await page.$('[data-template-import]');
    await importInput.uploadFile(path.join(process.cwd(), FIXTURE));
    await page.waitForSelector('[role="dialog"][aria-label="Import template"]', { timeout: 10000 });
    await sleep(300);
    const previewText = await dialogText(page);
    ok('prfpset preview maps slide up in', previewText.includes('In: Slide up (6 frames)'), previewText.slice(0, 120));
    ok('prfpset preview maps fade out', previewText.includes('Out: Fade (6 frames)'));
    ok(
        'prfpset preview reports unmapped entries',
        previewText.includes('Ignored entries: Position (X), Scale (X), Rotation'),
    );
    await shot(page, 'import-dialog-prfpset');
    await page.click('[data-template-dialog-apply]');
    await sleep(400);
    ok('prfpset apply closes the dialog', (await page.$('[role="dialog"]')) === null);

    // ---- export -> import round trip ----
    const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'syv-template-'));
    const cdp = await page.createCDPSession();
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
    await page.click('[data-template-export]');
    let exported = '';
    for (let i = 0; i < 20 && !exported; i++) {
        await sleep(250);
        exported = fs.readdirSync(downloadDir).find((f) => f.endsWith('.syvt.json')) ?? '';
    }
    ok('export writes a .syvt.json file', exported.endsWith('.syvt.json'), exported);
    if (exported) {
        const importInput2 = await page.$('[data-template-import]');
        await importInput2.uploadFile(path.join(downloadDir, exported));
        await page.waitForSelector('[role="dialog"][aria-label="Import template"]', { timeout: 10000 });
        await sleep(300);
        const roundtripText = await dialogText(page);
        ok(
            'round trip: exported setup re-imports with its name',
            roundtripText.includes('My setup'),
            roundtripText.slice(0, 120),
        );
        await shot(page, 'import-dialog-roundtrip');
        await page.click('[data-template-dialog-cancel]');
        await sleep(200);
    }

    // ---- unsupported format: clear bilingual error, no fake success ----
    const mogrt = path.join(downloadDir, 'title.mogrt');
    fs.writeFileSync(mogrt, '<PremiereData/>');
    const importInput3 = await page.$('[data-template-import]');
    await importInput3.uploadFile(mogrt);
    await page.waitForSelector('[role="dialog"][aria-label="Import template"]', { timeout: 10000 });
    await sleep(300);
    const errorText = await dialogText(page);
    ok(
        'unsupported format shows the bilingual error',
        errorText.includes('Unsupported format'),
        errorText.slice(0, 160),
    );
    ok('unsupported error links to docs/templates.md', errorText.includes('docs/templates.md'));
    await shot(page, 'import-dialog-unsupported');

    await page.close();
} finally {
    fs.writeFileSync(path.join(OUT, 'results.txt'), results.join('\n') + '\n');
    await browser.close();
}

const failed = results.filter((line) => line.startsWith('FAIL')).length;
console.log(`DONE ${results.length - failed}/${results.length} passed`);
process.exit(failed === 0 ? 0 : 1);
