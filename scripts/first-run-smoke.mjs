// First-run verification for the packaged build (dist/SubYourVid-win64,
// produced by `npm run make:portable`): proves the zip runs with zero
// checkout from a fresh install location and a fresh %LOCALAPPDATA% data
// directory, on a different cwd than the repo. Mirrors start.bat's steps
// directly (rather than invoking start.bat, which opens detached console
// windows Node can't capture logs from) so every step's output lands in a
// log file for evidence.
//
// Prerequisite: npm run make:portable
// Run: node scripts/first-run-smoke.mjs
// Output: docs/qa/firstrun/*.png (screenshots) and firstrun-smoke.log (steps)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DIST_APP = path.join(ROOT, 'dist', 'SubYourVid-win64');
const OUT = path.join(ROOT, 'docs', 'qa', 'firstrun');
fs.mkdirSync(OUT, { recursive: true });

// A dedicated port, distinct from the packaged app's default 8000, so this
// verification never collides with an unrelated server already running on
// this machine (e.g. a dev session) and silently talks to the wrong one.
const PORT = 8010;
const BASE = `http://127.0.0.1:${PORT}`;

// Override to reuse a previous run's dirs (skips re-downloading ffmpeg/whisper-cli,
// since `app:bootstrap` is idempotent) when iterating on this script itself.
const stamp = process.env.SYV_SMOKE_STAMP ?? Date.now();
const INSTALL_DIR = path.join(os.tmpdir(), `syv-smoke-install-${stamp}`);
const DATA_DIR = path.join(os.tmpdir(), `syv-smoke-data-${stamp}`);
const LOG_PATH = path.join(OUT, 'firstrun-smoke.log');
const logLines = [];

function log(line) {
    console.log(line);
    logLines.push(line);
}

function runStep(label, command, args, cwd, extraEnv = {}) {
    log(`\n$ (cwd=${cwd}) ${command} ${args.join(' ')}`);
    const result = spawnSync(command, args, {
        cwd,
        env: { ...process.env, ...extraEnv },
        encoding: 'utf8',
    });
    log(result.stdout ?? '');
    if (result.stderr) log(result.stderr);
    if (result.status !== 0) {
        throw new Error(`${label} exited with ${result.status}`);
    }
}

async function waitForUp(timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(`${BASE}/up`);
            if (response.status === 200) return;
        } catch {
            // server not listening yet
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    throw new Error(`server did not answer 200 at /up within ${timeoutMs}ms`);
}

/** Fails fast with a clear message instead of silently testing whatever else is on PORT. */
function assertPortFree() {
    return new Promise((resolve, reject) => {
        const socket = net.createConnection({ host: '127.0.0.1', port: PORT });
        socket.once('connect', () => {
            socket.destroy();
            reject(
                new Error(`port ${PORT} is already in use by another process; pick a different PORT in this script`),
            );
        });
        socket.once('error', () => {
            socket.destroy();
            resolve();
        });
    });
}

async function main() {
    if (!fs.existsSync(DIST_APP)) {
        throw new Error(`${DIST_APP} does not exist; run \`npm run make:portable\` first`);
    }
    await assertPortFree();

    log(`Install dir (fresh, different cwd): ${INSTALL_DIR}`);
    log(`Data dir (fresh %LOCALAPPDATA% stand-in): ${DATA_DIR}`);
    fs.cpSync(DIST_APP, INSTALL_DIR, { recursive: true });
    fs.mkdirSync(DATA_DIR, { recursive: true });

    const exe = path.join(INSTALL_DIR, 'subyourvid.exe');

    // Mirrors start.bat: copy public/+resources into the data dir, seed
    // .env.example, generate the key once, bootstrap, migrate.
    fs.cpSync(path.join(INSTALL_DIR, 'public'), path.join(DATA_DIR, 'public'), { recursive: true });
    fs.cpSync(path.join(INSTALL_DIR, 'resources'), path.join(DATA_DIR, 'resources'), { recursive: true });
    fs.copyFileSync(path.join(INSTALL_DIR, '.env.example'), path.join(DATA_DIR, '.env.example'));

    if (!fs.existsSync(path.join(DATA_DIR, '.env'))) {
        runStep('key:generate', exe, ['key:generate'], DATA_DIR);
    }
    runStep('app:bootstrap', exe, ['app:bootstrap'], DATA_DIR);
    runStep('migrate', exe, ['migrate', '--force'], DATA_DIR);

    const binDir = path.join(DATA_DIR, 'bin');
    const childEnv = { PATH: `${binDir};${process.env.PATH}`, SERVER_PORT: String(PORT) };

    log('\nStarting server + queue worker...');
    const serverLog = fs.openSync(path.join(OUT, 'server.log'), 'w');
    const workerLog = fs.openSync(path.join(OUT, 'worker.log'), 'w');
    const server = spawn(exe, [], {
        cwd: DATA_DIR,
        env: { ...process.env, ...childEnv },
        stdio: ['ignore', serverLog, serverLog],
    });
    const worker = spawn(exe, ['queue:work'], {
        cwd: DATA_DIR,
        env: { ...process.env, ...childEnv },
        stdio: ['ignore', workerLog, workerLog],
    });

    try {
        await waitForUp(60_000);
        log('/up answered 200.');

        const browser = await chromium.launch();
        // No seeded localStorage: this is a brand-new browser profile, exactly
        // what a beta user's first launch looks like.
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        page.on('pageerror', (error) => log(`  [page error] ${error.message}`));
        page.on('console', (message) => {
            if (message.type() === 'error') log(`  [console error] ${message.text()}`);
        });

        try {
            await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });

            // Catches a stale public/hot surviving into the packaged build: the server would
            // keep pointing the page at Vite's dead dev server instead of the built assets.
            const html = await page.content();
            if (html.includes('localhost:5173')) {
                throw new Error('served HTML references the Vite dev server (localhost:5173); public/hot is stale');
            }
            if (!html.includes('/build/assets')) {
                throw new Error('served HTML does not reference /build/assets; expected the built assets');
            }
            log('Served HTML references /build/assets, not the Vite dev server.');

            const splash = page.locator('[data-welcome-splash]');
            await splash.waitFor({ state: 'visible', timeout: 15_000 });
            await page.screenshot({ path: path.join(OUT, '01-first-screen-welcome-splash.png') });
            log('Captured first-screen screenshot (welcome splash).');

            // Dismiss the splash (marks it seen) before uploading, so the later
            // dashboard screenshot shows the project card, not the splash again.
            await page.locator('[data-welcome-skip]').click();
            await splash.waitFor({ state: 'hidden', timeout: 15_000 });

            const fixture = path.join(INSTALL_DIR, 'public', 'media', 'sample.mp4');
            if (!fs.existsSync(fixture)) throw new Error(`fixture video missing: ${fixture}`);
            await page.locator('[data-upload-input]').setInputFiles(fixture);
            await page.waitForURL(/\/editor\?project=\d+/, { timeout: 30_000 });
            const projectId = Number(new URL(page.url()).searchParams.get('project'));
            log(`Upload succeeded: navigated to the editor (project ${projectId}).`);

            await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
            const card = page.locator(`a[href="/editor?project=${projectId}"]`);
            await card.waitFor({ state: 'visible', timeout: 15_000 });
            await card.locator('img').waitFor({ state: 'visible', timeout: 15_000 });
            await page.screenshot({ path: path.join(OUT, '02-dashboard-with-uploaded-project.png') });
            log('Captured dashboard-with-project screenshot (thumbnail rendered).');
        } finally {
            await browser.close();
        }
    } finally {
        server.kill();
        worker.kill();
        fs.closeSync(serverLog);
        fs.closeSync(workerLog);
    }

    log('\nFirst-run smoke test passed.');
    fs.writeFileSync(LOG_PATH, logLines.join('\n'));
    console.log(`\nLog: ${LOG_PATH}`);
    console.log(`Screenshots: ${OUT}`);
}

main().catch((error) => {
    fs.writeFileSync(LOG_PATH, logLines.join('\n'));
    console.error(`\nFirst-run smoke test FAILED: ${error.message}`);
    console.error(`Install dir and data dir left in place for inspection:\n  ${INSTALL_DIR}\n  ${DATA_DIR}`);
    process.exitCode = 1;
});
