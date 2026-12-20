// One-off throwaway-server orchestration for a fidelity-capture round: boots
// the packaged build on its own port + data dir (same isolation pattern as
// scripts/e2e/regression.mjs), seeds a tiny project with cues/speakers so the
// editor renders non-empty, runs scripts/fidelity-capture.mjs against it, then
// runs _diff.py and tears the throwaway server + data dir down again. Never
// touches :8000 or a dev worktree's own server.
//
// Run: node scripts/fidelity-round.mjs
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_APP = path.join(ROOT, 'dist', 'SubYourVid-win64');
const PORT = 8013;
const BASE = `http://127.0.0.1:${PORT}`;
const INSTALL_DIR = path.join(os.tmpdir(), 'syv-fidelity-install');
const DATA_DIR = path.join(os.tmpdir(), 'syv-fidelity-data');

function assertPortFree(port) {
    return new Promise((resolve, reject) => {
        const socket = net.createConnection({ host: '127.0.0.1', port });
        socket.once('connect', () => {
            socket.destroy();
            reject(new Error(`port ${port} is already in use; this round needs it free`));
        });
        socket.once('error', () => {
            socket.destroy();
            resolve();
        });
    });
}

async function waitForUp(timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(`${BASE}/up`);
            if (response.status === 200) return;
        } catch {
            // not listening yet
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    throw new Error(`server did not answer 200 at /up within ${timeoutMs}ms`);
}

function runStep(label, command, args, cwd, extraEnv = {}) {
    const result = spawnSync(command, args, { cwd, env: { ...process.env, ...extraEnv }, encoding: 'utf8' });
    if (result.status !== 0) {
        throw new Error(`${label} exited with ${result.status}: ${result.stdout ?? ''} ${result.stderr ?? ''}`);
    }
}

function ensureFixtureVideo() {
    const dir = path.join(os.tmpdir(), 'syv-fidelity-fixtures');
    fs.mkdirSync(dir, { recursive: true });
    const video = path.join(dir, 'fixture.mp4');
    if (fs.existsSync(video)) return video;
    execFileSync(
        'ffmpeg',
        [
            '-y',
            '-f',
            'lavfi',
            '-i',
            'color=c=0x101010:s=640x360:r=30:d=2',
            '-f',
            'lavfi',
            '-i',
            'anullsrc=r=44100:cl=mono',
            '-shortest',
            '-pix_fmt',
            'yuv420p',
            '-c:v',
            'libx264',
            '-c:a',
            'aac',
            video,
        ],
        { stdio: 'inherit' },
    );
    return video;
}

function cleanup() {
    fs.rmSync(INSTALL_DIR, { recursive: true, force: true });
    fs.rmSync(DATA_DIR, { recursive: true, force: true });
}

async function main() {
    if (!fs.existsSync(DIST_APP)) {
        throw new Error(`${DIST_APP} does not exist; run \`npm run make:portable\` first`);
    }
    await assertPortFree(PORT);
    cleanup();

    fs.cpSync(DIST_APP, INSTALL_DIR, { recursive: true });
    fs.rmSync(path.join(INSTALL_DIR, 'public', 'hot'), { force: true });

    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.cpSync(path.join(INSTALL_DIR, 'public'), path.join(DATA_DIR, 'public'), { recursive: true });
    fs.cpSync(path.join(INSTALL_DIR, 'resources'), path.join(DATA_DIR, 'resources'), { recursive: true });
    fs.copyFileSync(path.join(INSTALL_DIR, '.env.example'), path.join(DATA_DIR, '.env.example'));

    const dataBinDir = path.join(DATA_DIR, 'bin');
    fs.mkdirSync(dataBinDir, { recursive: true });
    for (const file of fs.readdirSync(path.join(INSTALL_DIR, 'bin'))) {
        const dest = path.join(dataBinDir, file);
        if (!fs.existsSync(dest)) fs.copyFileSync(path.join(INSTALL_DIR, 'bin', file), dest);
    }

    const exe = path.join(INSTALL_DIR, 'subyourvid.exe');
    if (!fs.existsSync(path.join(DATA_DIR, '.env'))) runStep('key:generate', exe, ['key:generate'], DATA_DIR);
    runStep('app:bootstrap', exe, ['app:bootstrap'], DATA_DIR);
    runStep('migrate', exe, ['migrate', '--force'], DATA_DIR);

    const childEnv = { PATH: `${dataBinDir};${process.env.PATH}`, SERVER_PORT: String(PORT) };
    const serverLog = fs.openSync(path.join(os.tmpdir(), 'syv-fidelity-server.log'), 'w');
    const server = spawn(exe, [], {
        cwd: DATA_DIR,
        env: { ...process.env, ...childEnv },
        stdio: ['ignore', serverLog, serverLog],
    });

    try {
        await waitForUp(60_000);

        // Seed one project with a couple of speakers + cues via the real HTTP
        // API (no transcription/diarization needed — this is a structural/
        // styling proof, not a feature proof, and the diff mask already
        // excludes per-run content like cue text and the timeline).
        const fixture = ensureFixtureVideo();
        const form = new FormData();
        form.append('video', new Blob([fs.readFileSync(fixture)], { type: 'video/mp4' }), 'fixture.mp4');
        const created = await fetch(`${BASE}/api/projects`, { method: 'POST', body: form }).then((r) => r.json());
        const projectId = created.id ?? created.project?.id;
        if (!projectId) throw new Error(`project creation did not return an id: ${JSON.stringify(created)}`);

        const subtitleUrl = `${BASE}/api/projects/${projectId}/subtitle`;
        const doc = await fetch(subtitleUrl).then((r) => r.json());
        doc.speakers = [
            { id: 1, name: 'Andi', color: '#f2725a' },
            { id: 2, name: 'Pak Budi', color: '#2bb3a6' },
        ];
        doc.cues = [
            { id: 1, startFrame: 0, endFrame: 60, text: 'Selamat datang kembali di Ngobrol Santai.', speakerId: 1 },
            { id: 2, startFrame: 60, endFrame: 120, text: 'Hari ini tamunya spesial.', speakerId: 1 },
            { id: 3, startFrame: 120, endFrame: 180, text: 'Jadi, kita mulai dari awal ya.', speakerId: 2 },
        ];
        const saved = await fetch(subtitleUrl, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doc),
        });
        if (!saved.ok) throw new Error(`seeding subtitle doc failed: ${saved.status} ${await saved.text()}`);

        console.log(`seeded project ${projectId} on ${BASE}`);

        runStep('fidelity-capture', process.execPath, [path.join(ROOT, 'scripts', 'fidelity-capture.mjs')], ROOT, {
            FIDELITY_APP_BASE: BASE,
            FIDELITY_PAIRS: 'editor_dark,editor_light',
            FIDELITY_PROJECT: String(projectId),
        });

        const diff = spawnSync('python', [path.join(ROOT, 'docs', 'qa', 'fidelity-proof', '_diff.py')], {
            cwd: ROOT,
            encoding: 'utf8',
        });
        console.log(diff.stdout);
        if (diff.stderr) console.error(diff.stderr);
        fs.writeFileSync(path.join(os.tmpdir(), 'syv-fidelity-diff.txt'), diff.stdout ?? '');
    } finally {
        server.kill();
        await new Promise((resolve) => setTimeout(resolve, 500));
        cleanup();
    }
}

main().catch((error) => {
    console.error(`\nFIDELITY ROUND FAILED: ${error.message}`);
    process.exitCode = 1;
});
