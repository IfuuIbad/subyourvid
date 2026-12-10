// t_b3127e48 (UI/UX polish): before/after screenshots per changed surface.
// Deterministic states via request interception (loading delays, forced 500s,
// synthetic job rows) so every empty/loading/error surface is reachable without
// touching real project data. Run from repo root:
//   node docs/qa/probes/ui_polish_shots.mjs before
//   node docs/qa/probes/ui_polish_shots.mjs after
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const MODE = process.argv[2] === 'after' ? 'after' : 'before';
const OUT = path.join(process.cwd(), 'docs', 'screenshots', 'ui-polish');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => {
    results.push(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
    console.log(results[results.length - 1]);
};
const note = (name, text) => {
    results.push(`NOTE ${name} :: ${JSON.stringify(text).slice(0, 600)}`);
    console.log(`NOTE ${name}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}-${MODE}.png`) });
const dialogText = (page) => page.evaluate(() => document.querySelector('[role=dialog]')?.innerText ?? '(no dialog)');
const panelText = (page, label) =>
    page.evaluate((wanted) => {
        const header = [...document.querySelectorAll('h2')].find((h) => h.textContent.trim().toUpperCase() === wanted);
        return header?.closest('section')?.querySelector('header')?.innerText ?? '(no panel header)';
    }, label);

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});

async function newPage(handler) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.evaluateOnNewDocument(() => {
        window.localStorage.setItem('subyourvid.locale', 'en');
        window.localStorage.removeItem('subyourvid.hintDismissed');
    });
    if (handler) {
        await page.setRequestInterception(true);
        page.on('request', (req) => void handler(req).catch(() => req.continue().catch(() => {})));
    }
    return page;
}

const json = (req, body, status = 200) =>
    req.respond({ status, contentType: 'application/json', body: JSON.stringify(body) });
const delay = (ms) => sleep(ms);
const projectList = async () => {
    const res = await fetch(`${BASE}/api/projects`);
    return res.ok ? res.json() : { projects: [] };
};

try {
    const list = await projectList();
    const projects = Array.isArray(list) ? list : (list.projects ?? []);
    ok('server reachable', projects.length > 0, `${projects.length} projects`);
    const projectId = projects[0]?.id ?? 1;

    // 1. Root route: before serves the welcome page, after lands on /dashboard.
    {
        const page = await newPage();
        const response = await page.goto(`${BASE}/`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(400);
        ok(
            'root response status 200-or-302',
            [200, 302].includes(response?.status() ?? 0),
            `status=${response?.status()}`,
        );
        ok('root lands on /dashboard', page.url().endsWith('/dashboard'), page.url());
        note('root page text', await page.evaluate(() => document.body.innerText.slice(0, 120)));
        await shot(page, 'root-redirect');
        await page.close();
    }

    // 2. Dashboard: empty / loading / error / success (list forced where needed).
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects$/.test(url)) return json(req, { projects: [] });
            return req.continue();
        });
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0', timeout: 30000 });
        note('dashboard-empty text', await page.evaluate(() => document.body.innerText.slice(0, 300)));
        await shot(page, 'dashboard-empty');
        await page.close();
    }
    {
        const page = await newPage(async (req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects$/.test(url)) {
                await delay(6000);
                return json(req, []);
            }
            return req.continue();
        });
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await sleep(1000);
        note('dashboard-loading text', await page.evaluate(() => document.body.innerText.slice(0, 300)));
        await shot(page, 'dashboard-loading');
        await page.close();
    }
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects$/.test(url))
                return req.respond({ status: 500, body: 'boom' });
            return req.continue();
        });
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0', timeout: 30000 });
        note('dashboard-error text', await page.evaluate(() => document.body.innerText.slice(0, 300)));
        await shot(page, 'dashboard-error');
        await page.close();
    }
    {
        const page = await newPage();
        await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle0', timeout: 30000 });
        await shot(page, 'dashboard-success');
        await page.close();
    }

    // 3. Editor boot: project fetch delayed -> loading surface visible.
    {
        const page = await newPage(async (req) => {
            const url = req.url();
            if (req.method() === 'GET' && new RegExp(`/api/projects/${projectId}$`).test(url)) {
                await delay(6000);
                return req.continue();
            }
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await sleep(1000);
        note('editor-boot text', await page.evaluate(() => document.body.innerText.slice(0, 200)));
        await shot(page, 'editor-boot-loading');
        await page.close();
    }

    // 4. Save-state chip: saved (real autosave) and failed (PUT forced 500).
    // A real cue text edit (dblclick row -> type) so the debounced autosave fires.
    const editFirstCue = async (page) => {
        await page.evaluate(() => {
            const row = [...document.querySelectorAll('button')].find((b) => b.querySelector('span.block.truncate'));
            row?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        });
        await sleep(400);
        await page.keyboard.type('!');
    };
    {
        const page = await newPage();
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(800);
        await editFirstCue(page);
        await sleep(2500);
        note('save-chip-saved header', await panelText(page, 'CUES'));
        await shot(page, 'save-chip-saved');
        await page.close();
    }
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'PUT' && /\/api\/projects\/\d+\/subtitle$/.test(url))
                return req.respond({ status: 500, body: 'boom' });
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(800);
        await editFirstCue(page);
        await sleep(2500);
        note('save-chip-error header', await panelText(page, 'CUES'));
        await shot(page, 'save-chip-error');
        await page.close();
    }

    // 5. Transcribe dialog: running phase and failed phase (with cause + retry).
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects\/\d+\/transcribe$/.test(url))
                return json(req, { state: 'running', progress: 37, model: 'small', language: 'id' });
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(600);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find((b) =>
                ['Auto-subtitle', 'Subjudul otomatis'].includes(b.textContent.trim()),
            );
            btn?.click();
        });
        await sleep(800);
        note('transcribe-running dialog', await dialogText(page));
        await shot(page, 'transcribe-running');
        await page.close();
    }
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects\/\d+\/transcribe$/.test(url))
                return json(req, {
                    state: 'error',
                    progress: 25,
                    model: 'small',
                    error: 'whisper-cli exited with code 1: failed to process audio',
                });
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(600);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find((b) =>
                ['Auto-subtitle', 'Subjudul otomatis'].includes(b.textContent.trim()),
            );
            btn?.click();
        });
        await sleep(800);
        note('transcribe-failed dialog', await dialogText(page));
        await shot(page, 'transcribe-failed');
        await page.close();
    }

    // 6. Export queue: idle, and running + failed rows (synthetic job history).
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects\/\d+\/export-jobs$/.test(url))
                return json(req, { jobs: [] });
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(600);
        await page.keyboard.down('Control');
        await page.keyboard.press('KeyE');
        await page.keyboard.up('Control');
        await sleep(800);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('[role=dialog] button')].find((b) =>
                b.textContent.trim().startsWith('Video'),
            );
            btn?.click();
        });
        await sleep(400);
        note('export-queue-idle dialog', await dialogText(page));
        await shot(page, 'export-queue-idle');
        await page.close();
    }
    {
        const page = await newPage((req) => {
            const url = req.url();
            if (req.method() === 'GET' && /\/api\/projects\/\d+\/export-jobs$/.test(url))
                return json(req, {
                    jobs: [
                        {
                            id: 91,
                            kind: 'mp4_landscape',
                            status: 'running',
                            progress: 42,
                            outputUrl: '/api/projects/x/export-jobs/91/download',
                            error: null,
                        },
                        {
                            id: 92,
                            kind: 'mp4_shorts',
                            status: 'failed',
                            progress: 100,
                            outputUrl: '',
                            error: 'ffmpeg exited with code 1: No such file or directory',
                        },
                    ],
                });
            return req.continue();
        });
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(600);
        await page.keyboard.down('Control');
        await page.keyboard.press('KeyE');
        await page.keyboard.up('Control');
        await sleep(800);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('[role=dialog] button')].find((b) =>
                b.textContent.trim().startsWith('Video'),
            );
            btn?.click();
        });
        await sleep(400);
        note('export-queue-running-failed dialog', await dialogText(page));
        await shot(page, 'export-queue-running-failed');
        await page.close();
    }

    // 7. First-run hint strip (after only: it does not exist before this task).
    if (MODE === 'after') {
        const page = await newPage();
        await page.goto(`${BASE}/editor?project=${projectId}`, { waitUntil: 'networkidle0', timeout: 30000 });
        await sleep(800);
        note('hint-strip text', await page.evaluate(() => document.body.innerText.slice(0, 300)));
        await shot(page, 'editor-hint-strip');
        await page.close();
    }

    console.log(
        `\nSHOTS ${MODE}: ${fs.readdirSync(OUT).filter((f) => f.endsWith(`-${MODE}.png`)).length} files in docs/screenshots/ui-polish`,
    );
} finally {
    await browser.close();
    fs.writeFileSync(path.join(OUT, `results-${MODE}.txt`), results.join('\n') + '\n');
}
