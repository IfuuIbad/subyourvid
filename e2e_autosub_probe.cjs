// t_f570ef68 manual E2E: upload -> auto-subtitle -> review -> accept.
// Throwaway probe (web-ui-verify-shots pattern); run from repo root, delete after.
const fs = require('fs');
const puppeteer = require('puppeteer-core');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:8123';
const SHOTS = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\hermes-shots';
const FIXTURE = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\syv-e2e\\fixture.mp4';
const FAIL_SENTINEL = 'C:\\Users\\paimon\\AppData\\Local\\Temp\\syv-e2e\\FAIL';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail) => {
    results.push(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
    console.log(results[results.length - 1]);
};
const bodyText = (page) => page.evaluate(() => document.body.innerText);
let browser;
async function clickButton(page, label) {
    await page.evaluate((label) => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === label);
        if (btn) btn.click();
    }, label);
}

(async () => {
    browser = await puppeteer.launch({
        executablePath: EDGE,
        headless: 'new',
        defaultViewport: { width: 1600, height: 900 },
    });
    const page = await browser.newPage();

    // ---- 1. Upload flow: dropzone -> progress -> create project -> editor ----
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            await page.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded', timeout: 15000 });
            break;
        } catch (error) {
            if (attempt === 2) throw error;
        }
    }
    await page.waitForSelector('input[type=file]', { timeout: 15000 });
    const input = await page.$('input[type=file]');
    await input.uploadFile(FIXTURE);
    let sawProgress = false;
    for (let i = 0; i < 60; i++) {
        const text = await bodyText(page);
        if (/Uploading/i.test(text)) {
            sawProgress = true;
            await page.screenshot({ path: SHOTS + '\\auto-sub-01-upload-progress.png' });
            break;
        }
        if (/\/editor/.test(page.url())) break;
        await sleep(25);
    }
    await page.waitForFunction(() => window.location.pathname === '/editor', { timeout: 30000 });
    await sleep(1200);
    const editorUrl = page.url();
    ok('upload creates project and navigates to editor', /\/editor\?project=\d+/.test(editorUrl), editorUrl);
    ok('upload progress UI shown during transfer', sawProgress);
    await page.screenshot({ path: SHOTS + '\\auto-sub-01-editor.png' });

    // ---- 2. Auto-subtitle dialog: model picker ----
    await clickButton(page, 'Auto-subtitle');
    await page.waitForSelector('[role=dialog]');
    const picker = await page.evaluate(() => {
        const radios = [...document.querySelectorAll('input[name=whisper-model]')];
        const hints = [...document.querySelectorAll('[role=dialog] label')].map(
            (l) => l.querySelector('span:last-child')?.textContent ?? '',
        );
        return { options: radios.map((r) => r.value), checked: radios.find((r) => r.checked)?.value, hints };
    });
    ok(
        'picker lists 3 models (small, base, large-v3)',
        JSON.stringify(picker.options) === JSON.stringify(['small', 'base', 'large-v3']),
        JSON.stringify(picker.options),
    );
    ok('small is the default', picker.checked === 'small', String(picker.checked));
    ok(
        'size + speed hints per model',
        picker.hints.length === 3 && picker.hints.every((h) => /MB|GB/.test(h)),
        JSON.stringify(picker.hints),
    );
    await page.screenshot({ path: SHOTS + '\\auto-sub-02-pick.png' });

    // ---- 3. Start -> progress UI (spinner + stage text + %) ----
    await clickButton(page, 'Start transcription');
    let progressLine = null;
    for (let i = 0; i < 80; i++) {
        const text = await bodyText(page);
        const line = text.split('\n').find((l) => /%/.test(l) && /Queued|Transcribing/i.test(text));
        if (line) {
            progressLine = line;
            await page.screenshot({ path: SHOTS + '\\auto-sub-03-progress.png' });
            break;
        }
        if (/Review transcript/i.test(text)) break;
        await sleep(150);
    }
    ok('progress UI (stage text + %) visible while running', !!progressLine, String(progressLine));
    const spinner = await page.evaluate(() => !!document.querySelector('.animate-spin'));
    ok('spinner rendered during run', spinner);

    // ---- 4. Review step: list, inline edit, include/exclude, Accept all ----
    await page.waitForFunction(() => /Review transcript/i.test(document.body.innerText), { timeout: 30000 });
    await sleep(300);
    const rowsBefore = await page.evaluate(() =>
        [...document.querySelectorAll('[role=dialog] li')].map((r) => ({
            text: r.querySelector('input[type=text]')?.value,
            checked: r.querySelector('input[type=checkbox]')?.checked,
        })),
    );
    ok('review lists the 3 generated cues', rowsBefore.length === 3, JSON.stringify(rowsBefore.map((r) => r.text)));
    ok(
        'every cue starts included',
        rowsBefore.every((r) => r.checked === true),
    );
    ok(
        'timecodes shown per cue',
        await page.evaluate(() =>
            /\d\d:\d\d:\d\d/.test(document.querySelector('[role=dialog] li span')?.textContent ?? ''),
        ),
    );

    await page.evaluate(() => {
        const rows = [...document.querySelectorAll('[role=dialog] li')];
        rows[1].querySelector('input[type=checkbox]').click();
        rows[2].querySelector('input[type=text]').select();
    });
    await page.keyboard.type('Edited by E2E');
    const count = await page.evaluate(() =>
        document.body.innerText.split('\n').find((l) => /of \d+ cues included|included/i.test(l)),
    );
    ok('included count updates on exclude', /2 of 3/.test(String(count)), String(count));
    await page.screenshot({ path: SHOTS + '\\auto-sub-04-review.png' });

    await clickButton(page, 'Accept all');
    await sleep(900);
    const after = await page.evaluate(() => ({
        dialogOpen: !!document.querySelector('[role=dialog]'),
        body: document.body.innerText,
    }));
    ok('dialog closes on accept', !after.dialogOpen);
    ok('timeline/cue list populated with edited cue', /Edited by E2E/.test(after.body));
    ok('excluded cue dropped from timeline', !/excluded in review/.test(after.body));
    await page.screenshot({ path: SHOTS + '\\auto-sub-05-accepted.png' });

    const projectId = editorUrl.match(/project=(\d+)/)[1];
    const doc = await page.evaluate(async (id) => (await fetch(`/api/projects/${id}/subtitle`)).json(), projectId);
    ok(
        'accept PUT the expected doc payload server-side',
        doc.cues.length === 2 && doc.cues[1].text === 'Edited by E2E' && !doc.cues.some((c) => /excluded/.test(c.text)),
        JSON.stringify(doc.cues.map((c) => ({ id: c.id, text: c.text }))),
    );

    // ---- 5. Error state: model not downloaded -> command prompt ----
    await clickButton(page, 'Auto-subtitle');
    await page.waitForSelector('[role=dialog]');
    await page.evaluate(() =>
        [...document.querySelectorAll('input[name=whisper-model]')].find((r) => r.value === 'base')?.click(),
    );
    await clickButton(page, 'Start transcription');
    await page.waitForFunction(() => /not downloaded/i.test(document.body.innerText), { timeout: 30000 });
    const missing = await bodyText(page);
    ok('missing model prompts with the download command', /cargo run -- model:download base/.test(missing));
    ok(
        'missing model offers retry',
        await page.evaluate(() =>
            [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Retry'),
        ),
    );
    await page.screenshot({ path: SHOTS + '\\auto-sub-06-missing-model.png' });

    // ---- 6. Error state: transcribe failed -> retry ----
    fs.writeFileSync(FAIL_SENTINEL, '1');
    await clickButton(page, 'Close');
    await sleep(200);
    await clickButton(page, 'Auto-subtitle');
    await page.waitForSelector('[role=dialog]');
    await page.evaluate(() =>
        [...document.querySelectorAll('input[name=whisper-model]')].find((r) => r.value === 'small')?.click(),
    );
    await clickButton(page, 'Start transcription');
    await page.waitForFunction(() => /Transcription failed/i.test(document.body.innerText), { timeout: 30000 });
    ok(
        'failed run shows error state with retry',
        await page.evaluate(() =>
            [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Retry'),
        ),
    );
    await page.screenshot({ path: SHOTS + '\\auto-sub-07-failed.png' });
    fs.unlinkSync(FAIL_SENTINEL);
    await clickButton(page, 'Retry');
    await sleep(600);
    const retried = await bodyText(page);
    ok('retry re-starts the run (leaves error state)', /Queued|Transcribing|Review transcript/i.test(retried));
    await page.screenshot({ path: SHOTS + '\\auto-sub-08-retry.png' });

    await browser.close();
    console.log('\n=== SUMMARY ===');
    for (const line of results) console.log(line);
    const failed = results.filter((r) => r.startsWith('FAIL')).length;
    console.log(`\n${results.length - failed}/${results.length} passed`);
    process.exit(failed ? 1 : 0);
})().catch((error) => {
    console.error('E2E crashed:', error);
    Promise.resolve(browser?.close())
        .catch(() => {})
        .finally(() => process.exit(2));
});
