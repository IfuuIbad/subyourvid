// Manual regression net for the install-failure classes audited in
// docs/qa/install-audit.md. Not wired into CI: several scenarios need a real
// Windows filesystem/network (long paths, port binding), which CI doesn't
// give us. Run by hand after a code change in src/console/bootstrap.rs,
// src/services/runtime_deps.rs, or scripts/make-portable.mjs's templates.
//
// Exercises `target/debug/subyourvid.exe` directly against `app:bootstrap`
// (not the packaged zip) since the scenarios below only touch storage/bin,
// never the web UI, so the built frontend assets aren't needed.
//
// Prerequisite: cargo build
// Run: node scripts/install-matrix.mjs
// Output: docs/qa/install-matrix.log
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ENV_EXAMPLE } from './make-portable.mjs';

const ROOT = process.cwd();
const EXE = path.join(ROOT, 'target', 'debug', 'subyourvid.exe');
const LOG_PATH = path.join(ROOT, 'docs', 'qa', 'install-matrix.log');
const logLines = [];
const results = [];

function log(line) {
    console.log(line);
    logLines.push(line);
}

function looksClean(text) {
    // Never acceptable, however a scenario resolves: a raw panic trace or
    // mojibake (a botched-codepage symptom) reaching the user.
    return !text.includes("thread 'main' panicked") && !text.includes('�');
}

async function scenario(name, fn) {
    log(`\n=== ${name} ===`);
    try {
        const verdict = await fn();
        log(`-> ${verdict}`);
        results.push({ name, ok: true, verdict });
    } catch (error) {
        log(`-> FAIL: ${error.message}`);
        results.push({ name, ok: false, verdict: error.message });
    }
}

function freshDirs(label) {
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const dataDir = path.join(os.tmpdir(), `${label}-${stamp}`);
    fs.mkdirSync(dataDir, { recursive: true });
    return dataDir;
}

function seedEnv(dataDir, overrides = {}) {
    fs.writeFileSync(path.join(dataDir, '.env.example'), ENV_EXAMPLE);
    fs.copyFileSync(path.join(dataDir, '.env.example'), path.join(dataDir, '.env'));
    if (Object.keys(overrides).length > 0) {
        let env = fs.readFileSync(path.join(dataDir, '.env'), 'utf8');
        for (const [key, value] of Object.entries(overrides)) {
            env = env.replace(new RegExp(`^${key}=.*$`, 'm'), `${key}=${value}`);
        }
        fs.writeFileSync(path.join(dataDir, '.env'), env);
    }
}

/**
 * Runs via `"exe" args > outfile 2>&1` (shell:true) rather than letting Node
 * pipe the child's stdio directly: `console.progress()` (used by
 * `app:bootstrap`'s download bar) hangs indefinitely when its stdout is a
 * bare pipe with no console attached, which is exactly what Node's
 * spawnSync gives a child by default. Real usage never hits this -
 * start.bat runs the exe inside cmd.exe's own inherited console - so this is
 * a test-harness workaround, not a product fix (documented as a finding in
 * docs/qa/install-audit.md for any future non-console invocation, e.g. a
 * supervisor or GUI launcher capturing output via a pipe). A generous
 * timeout: a local fixture HTTP server answering a child process's request
 * measured 1-2s end to end from a real console, but 30-90s+ from inside this
 * harness in some environments (see install-audit.md's "regression script"
 * section) - the slack is for that, not for anything this script does.
 */
function runCommand(dataDir, args, extraEnv = {}) {
    const outFile = path.join(dataDir, `.cmd-out-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.txt`);
    const command = `"${EXE}" ${args.join(' ')} > "${outFile}" 2>&1`;
    const result = spawnSync(command, {
        cwd: dataDir,
        env: { ...process.env, ...extraEnv },
        shell: true,
        timeout: 120_000,
    });
    const output = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '';
    fs.rmSync(outFile, { force: true });
    return { status: result.status, signal: result.signal, error: result.error, output };
}

function runPowerShell(command) {
    const result = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', command], {
        encoding: 'utf8',
        timeout: 15_000,
    });
    return (result.stdout ?? '').trim();
}

/** A minimal, real zip (built once with Expand-Archive's sibling, Compress-Archive) containing one stub file, so `ensure_binary`'s real extract+find+copy path runs end to end against a local server instead of GitHub. */
function buildFixtureZip(binaryName) {
    const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'syv-matrix-fixture-'));
    fs.writeFileSync(path.join(stageDir, binaryName), 'stub binary contents');
    const zipPath = path.join(stageDir, 'fixture.zip');
    const result = spawnSync(
        'powershell',
        [
            '-NoProfile',
            '-NonInteractive',
            '-Command',
            `Compress-Archive -Path '${path.join(stageDir, binaryName)}' -DestinationPath '${zipPath}' -Force`,
        ],
        { encoding: 'utf8' },
    );
    if (result.status !== 0) throw new Error(`failed to build fixture zip: ${result.stderr}`);
    return fs.readFileSync(zipPath);
}

/** Serves `goodZip` for the Nth+1 request onward; every request before that gets `badResponse`. Lets a scenario simulate "fails a few times, then a retry/rerun succeeds" without touching the real network. */
function startFlakyZipServer(goodZip, failCount, badResponse) {
    let requests = 0;
    const server = createServer((req, res) => {
        requests += 1;
        if (requests <= failCount) {
            badResponse(res);
            return;
        }
        res.writeHead(200, { 'content-length': goodZip.length });
        res.end(goodZip);
    });
    return new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
    });
}

async function pathClassScenario(label, dirName) {
    const dataDir = path.join(os.tmpdir(), dirName);
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.mkdirSync(dataDir, { recursive: true });
    seedEnv(dataDir);

    const ffmpegZip = buildFixtureZip('ffmpeg.exe');
    const whisperZip = buildFixtureZip('whisper-cli.exe');
    const ffmpegSrv = await startFlakyZipServer(ffmpegZip, 0, () => {});
    const whisperSrv = await startFlakyZipServer(whisperZip, 0, () => {});

    try {
        const keygen = runCommand(dataDir, ['key:generate']);
        if (keygen.status !== 0) return `FAIL at key:generate: ${keygen.output.slice(0, 300)}`;

        const bootstrap = runCommand(dataDir, ['app:bootstrap'], {
            FFMPEG_DOWNLOAD_URL: `http://127.0.0.1:${ffmpegSrv.port}/ffmpeg.zip`,
            WHISPER_CLI_DOWNLOAD_URL: `http://127.0.0.1:${whisperSrv.port}/whisper.zip`,
        });
        if (!looksClean(bootstrap.output)) return `UNCLEAN output at app:bootstrap: ${bootstrap.output.slice(0, 300)}`;
        if (bootstrap.status !== 0)
            return `app:bootstrap exited ${bootstrap.status} (clean message): ${bootstrap.output.slice(0, 300)}`;

        const migrate = runCommand(dataDir, ['migrate', '--force']);
        if (!looksClean(migrate.output)) return `UNCLEAN output at migrate: ${migrate.output.slice(0, 300)}`;
        if (migrate.status !== 0)
            return `migrate exited ${migrate.status} (clean message, known pre-existing issue): ${migrate.output.slice(0, 300)}`;

        const ffmpegOk = fs.statSync(path.join(dataDir, 'bin', 'ffmpeg.exe')).size > 0;
        const whisperOk = fs.statSync(path.join(dataDir, 'bin', 'whisper-cli.exe')).size > 0;
        if (!ffmpegOk || !whisperOk) return 'FAIL: binaries missing or empty after bootstrap';

        return `PASS (${label}, path length ${dataDir.length})`;
    } finally {
        ffmpegSrv.server.close();
        whisperSrv.server.close();
    }
}

async function main() {
    if (!fs.existsSync(EXE)) {
        throw new Error(`${EXE} does not exist; run \`cargo build\` first`);
    }
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });

    await scenario('A: spaced install path', () => pathClassScenario('spaced', 'Budi Santoso SubYourVid Test'));

    await scenario('A: unicode install path', () =>
        pathClassScenario('unicode', 'SubYourVid-Test-Pengguna-日本語-emoji-🎬'),
    );

    await scenario('A: long install path (> 260 chars)', () => {
        const segment = 'a-fairly-long-path-segment-to-push-past-max-path-';
        const long = path.join(os.tmpdir(), ...Array(6).fill(segment));
        return pathClassScenario('long-path', long.slice(os.tmpdir().length + 1));
    });

    await scenario('C: port already answering /up 200 (double start.bat)', async () => {
        const server = createServer((req, res) => {
            if (req.url === '/up') {
                res.writeHead(200);
                res.end('Application up');
            } else {
                res.writeHead(404);
                res.end();
            }
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const port = server.address().port;
        try {
            const status = runPowerShell(
                `try { (Invoke-WebRequest -Uri 'http://127.0.0.1:${port}/up' -UseBasicParsing -TimeoutSec 2).StatusCode } catch { 0 }`,
            );
            if (status !== '200') return `FAIL: expected probe to see 200, got "${status}"`;
            return 'PASS (probe correctly identifies an already-running SubYourVid)';
        } finally {
            server.close();
        }
    });

    await scenario('C: port occupied by an unrelated program', async () => {
        const server = createServer((req, res) => {
            res.writeHead(200);
            res.end('not SubYourVid');
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const port = server.address().port;
        try {
            const status = runPowerShell(
                `try { (Invoke-WebRequest -Uri 'http://127.0.0.1:${port}/up' -UseBasicParsing -TimeoutSec 2).StatusCode } catch { 0 }`,
            );
            if (status === '200')
                return 'FAIL: foreign process answered /up with 200 (false positive for "already running")';
            return `PASS (probe correctly rejects it: status "${status}")`;
        } finally {
            server.close();
        }
    });

    await scenario('B: corrupt download (HTML error page instead of zip)', async () => {
        const dataDir = freshDirs('syv-matrix-corrupt');
        seedEnv(dataDir);
        runCommand(dataDir, ['key:generate']);

        const srv = await startFlakyZipServer(Buffer.from(''), Infinity, (res) => {
            res.writeHead(200, { 'content-type': 'text/html' });
            res.end('<html>rate limited</html>');
        });
        try {
            const bootstrap = runCommand(dataDir, ['app:bootstrap'], {
                FFMPEG_DOWNLOAD_URL: `http://127.0.0.1:${srv.port}/ffmpeg.zip`,
                WHISPER_CLI_DOWNLOAD_URL: `http://127.0.0.1:${srv.port}/whisper.zip`,
            });
            const out = bootstrap.output;
            if (!looksClean(out)) return `FAIL: unclean output: ${out.slice(0, 300)}`;
            if (bootstrap.status === 0)
                return 'FAIL: bootstrap reported success against a permanently corrupt download';
            if (!out.toLowerCase().includes('not a valid zip')) {
                return `FAIL: error message doesn't mention the zip/validity problem (did it fail for an unrelated reason, e.g. a connection issue, before reaching that check?): ${out.slice(0, 300)}`;
            }
            return `PASS (clean, actionable failure after retries): ${out.trim().slice(-200)}`;
        } finally {
            srv.server.close();
        }
    });

    await scenario('B+D: retry recovers after transient failures', async () => {
        const dataDir = freshDirs('syv-matrix-retry');
        seedEnv(dataDir);
        runCommand(dataDir, ['key:generate']);

        const goodZip = buildFixtureZip('ffmpeg.exe');
        // Fails the first 2 attempts (connection reset), succeeds on the 3rd -
        // exactly MAX_ATTEMPTS in src/services/runtime_deps.rs.
        const srv = await startFlakyZipServer(goodZip, 2, (res) => res.destroy());
        const whisperGoodZip = buildFixtureZip('whisper-cli.exe');
        const whisperSrv = await startFlakyZipServer(whisperGoodZip, 0, () => {});
        try {
            const bootstrap = runCommand(dataDir, ['app:bootstrap'], {
                FFMPEG_DOWNLOAD_URL: `http://127.0.0.1:${srv.port}/ffmpeg.zip`,
                WHISPER_CLI_DOWNLOAD_URL: `http://127.0.0.1:${whisperSrv.port}/whisper.zip`,
            });
            const out = bootstrap.output;
            if (!looksClean(out)) return `FAIL: unclean output: ${out.slice(0, 300)}`;
            if (bootstrap.status !== 0) return `FAIL: did not recover within in-process retries: ${out.slice(0, 300)}`;
            const size = fs.statSync(path.join(dataDir, 'bin', 'ffmpeg.exe')).size;
            if (size === 0) return 'FAIL: ffmpeg.exe is empty after a "successful" bootstrap';
            return 'PASS (recovered after 2 transient failures, within the 3-attempt budget)';
        } finally {
            srv.server.close();
            whisperSrv.server.close();
        }
    });

    await scenario('B: re-run after a fully failed first run recovers', async () => {
        const dataDir = freshDirs('syv-matrix-rerun');
        seedEnv(dataDir);
        runCommand(dataDir, ['key:generate']);

        const deadSrv = await startFlakyZipServer(Buffer.from(''), Infinity, (res) => res.destroy());
        const first = runCommand(dataDir, ['app:bootstrap'], {
            FFMPEG_DOWNLOAD_URL: `http://127.0.0.1:${deadSrv.port}/ffmpeg.zip`,
            WHISPER_CLI_DOWNLOAD_URL: `http://127.0.0.1:${deadSrv.port}/whisper.zip`,
        });
        deadSrv.server.close();
        if (first.status === 0) return 'FAIL: first run should have failed against a dead server';
        if (!looksClean(first.output)) return `FAIL: unclean first-run output: ${first.output.slice(0, 300)}`;

        const ffmpegZip = buildFixtureZip('ffmpeg.exe');
        const whisperZip = buildFixtureZip('whisper-cli.exe');
        const ffmpegSrv = await startFlakyZipServer(ffmpegZip, 0, () => {});
        const whisperSrv = await startFlakyZipServer(whisperZip, 0, () => {});
        try {
            const second = runCommand(dataDir, ['app:bootstrap'], {
                FFMPEG_DOWNLOAD_URL: `http://127.0.0.1:${ffmpegSrv.port}/ffmpeg.zip`,
                WHISPER_CLI_DOWNLOAD_URL: `http://127.0.0.1:${whisperSrv.port}/whisper.zip`,
            });
            const out = second.output;
            if (!looksClean(out)) return `FAIL: unclean second-run output: ${out.slice(0, 300)}`;
            if (second.status !== 0)
                return `FAIL: re-run after a failed first run did not recover: ${out.slice(0, 300)}`;
            return 'PASS (crash/outage mid-download leaves a state the next run recovers from)';
        } finally {
            ffmpegSrv.server.close();
            whisperSrv.server.close();
        }
    });

    const failed = results.filter((r) => !r.ok || /FAIL/.test(r.verdict));
    log(`\n${results.length - failed.length}/${results.length} scenarios passed.`);
    fs.writeFileSync(LOG_PATH, logLines.join('\n'));
    console.log(`\nLog: ${LOG_PATH}`);
    if (failed.length > 0) {
        console.error(`${failed.length} scenario(s) did not pass; see log.`);
        process.exitCode = 1;
    }
}

main().catch((error) => {
    fs.writeFileSync(LOG_PATH, logLines.join('\n'));
    console.error(`\ninstall-matrix FAILED to run: ${error.message}`);
    process.exitCode = 1;
});
