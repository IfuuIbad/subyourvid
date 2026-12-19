// Manual regression net for "Uninstall SubYourVid.bat" (scripts/make-portable.mjs's
// UNINSTALL_BAT template): proves it only ever stops processes and deletes data
// under scratch install/data/backup dirs passed in via env vars - never the real
// %LOCALAPPDATA% or Desktop. Not wired into CI: needs a real cmd.exe + PowerShell.
//
// Run: node scripts/uninstall-matrix.mjs
// Output: docs/qa/uninstall-matrix.log
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { UNINSTALL_BAT } from './make-portable.mjs';

const ROOT = process.cwd();
const LOG_PATH = path.join(ROOT, 'docs', 'qa', 'uninstall-matrix.log');
const logLines = [];
const results = [];

function log(line) {
    console.log(line);
    logLines.push(line);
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

function freshScratch(label) {
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const root = path.join(os.tmpdir(), `syv-uninstall-${label}-${stamp}`);
    const installDir = path.join(root, 'install');
    // Must contain "SubYourVid" - the script refuses to rmdir a path that doesn't.
    const dataDir = path.join(root, 'SubYourVid');
    const backupDir = path.join(root, 'backup');
    fs.mkdirSync(installDir, { recursive: true });
    fs.mkdirSync(backupDir, { recursive: true });
    fs.writeFileSync(path.join(installDir, 'Uninstall SubYourVid.bat'), UNINSTALL_BAT);
    return { installDir, dataDir, backupDir };
}

function seedDataDir(dataDir) {
    fs.mkdirSync(path.join(dataDir, 'storage', 'app', 'videos', '1'), { recursive: true });
    fs.writeFileSync(path.join(dataDir, 'database.sqlite'), 'fake-db');
    fs.writeFileSync(path.join(dataDir, 'storage', 'app', 'videos', '1', 'source.mp4'), 'fake-video');
}

/**
 * Feeds answers via a real `<` file redirection rather than spawnSync's
 * `input` pipe: cmd.exe's `set /p` only reliably reads one line from a piped
 * stdin (every later `set /p` sees EOF) but reads a redirected file's lines
 * correctly one by one - the same way a real double-click's console input
 * works, just scripted.
 */
function runUninstall({ installDir, dataDir, backupDir }, answers) {
    const batPath = path.join(installDir, 'Uninstall SubYourVid.bat');
    const inputPath = path.join(installDir, '.answers.txt');
    fs.writeFileSync(inputPath, answers.map((a) => `${a}\r\n`).join(''));
    try {
        return spawnSync(`"${batPath}" < "${inputPath}"`, [], {
            cwd: installDir,
            env: { ...process.env, SUBYOURVID_DATA_DIR: dataDir, SUBYOURVID_BACKUP_DIR: backupDir },
            encoding: 'utf8',
            timeout: 30_000,
            shell: true,
        });
    } finally {
        fs.rmSync(inputPath, { force: true });
    }
}

/** Copies a real, idle PE binary to the exact exe path the script matches on (`%INSTALL_DIR%*`), so `Get-Process`'s `.Path` lines up without a real subyourvid.exe build. */
function spawnFakeProcess(installDir) {
    const exe = path.join(installDir, 'subyourvid.exe');
    fs.copyFileSync('C:\\Windows\\System32\\ping.exe', exe);
    const child = spawn(exe, ['-t', '127.0.0.1'], {
        cwd: installDir,
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
    });
    child.unref();
    return child.pid;
}

function isRunning(pid) {
    const result = spawnSync(
        'powershell',
        [
            '-NoProfile',
            '-NonInteractive',
            '-Command',
            `Get-Process -Id ${pid} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id`,
        ],
        { encoding: 'utf8' },
    );
    return result.stdout.trim() === String(pid);
}

async function main() {
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });

    await scenario('declines everything up front: data dir untouched', () => {
        const scratch = freshScratch('decline');
        seedDataDir(scratch.dataDir);
        const before = JSON.stringify(fs.readdirSync(scratch.dataDir));
        runUninstall(scratch, ['N']);
        const after = JSON.stringify(fs.readdirSync(scratch.dataDir));
        if (before !== after) return 'FAIL: data dir changed despite declining at the first prompt';
        return 'PASS';
    });

    await scenario('stops its own running process by exe path, keeps data when wipe declined', () => {
        const scratch = freshScratch('stop');
        seedDataDir(scratch.dataDir);
        const pid = spawnFakeProcess(scratch.installDir);
        try {
            if (!isRunning(pid)) throw new Error('fake process did not start');
            const result = runUninstall(scratch, ['Y', 'N']);
            if (isRunning(pid)) return `FAIL: process ${pid} still running after uninstall`;
            if (!fs.existsSync(scratch.dataDir)) return 'FAIL: data dir removed despite declining the wipe';
            if (!/Proses dihentikan|Processes stopped/.test(result.stdout)) {
                return `FAIL: did not report stopping the process: ${result.stdout}`;
            }
            return 'PASS';
        } finally {
            if (isRunning(pid)) spawnSync('taskkill', ['/PID', String(pid), '/F']);
        }
    });

    await scenario('wipes data dir without a backup zip when backup is declined', () => {
        const scratch = freshScratch('wipe-nobackup');
        seedDataDir(scratch.dataDir);
        runUninstall(scratch, ['Y', 'Y', 'N', 'YES']);
        if (fs.existsSync(scratch.dataDir)) return 'FAIL: data dir still exists';
        if (fs.existsSync(path.join(scratch.backupDir, 'SubYourVid-backup.zip'))) {
            return 'FAIL: backup zip created despite declining the backup';
        }
        return 'PASS';
    });

    await scenario('backs up project videos before wiping when asked', () => {
        const scratch = freshScratch('wipe-backup');
        seedDataDir(scratch.dataDir);
        runUninstall(scratch, ['Y', 'Y', 'Y', 'YES']);
        const zip = path.join(scratch.backupDir, 'SubYourVid-backup.zip');
        if (!fs.existsSync(zip)) return 'FAIL: backup zip was not created';
        if (fs.statSync(zip).size === 0) return 'FAIL: backup zip is empty';
        if (fs.existsSync(scratch.dataDir)) return 'FAIL: data dir still exists after the wipe';
        return 'PASS';
    });

    await scenario('cancelling the final YES confirm leaves data in place', () => {
        const scratch = freshScratch('final-cancel');
        seedDataDir(scratch.dataDir);
        runUninstall(scratch, ['Y', 'Y', 'N', 'no']);
        if (!fs.existsSync(scratch.dataDir)) return 'FAIL: data dir removed without the exact "YES" confirmation';
        return 'PASS';
    });

    await scenario('no data dir at all is a clean no-op', () => {
        const scratch = freshScratch('no-data-dir');
        const result = runUninstall(scratch, ['Y']);
        if (fs.existsSync(scratch.dataDir)) return 'FAIL: data dir should never have been created by the script';
        if (!/Tidak ada folder data|No data folder/.test(result.stdout)) {
            return `FAIL: missing the "nothing to remove" message: ${result.stdout}`;
        }
        return 'PASS';
    });

    await scenario('static audit: exactly one rmdir, gated behind the path safety check', () => {
        const rmdirCount = (UNINSTALL_BAT.match(/rmdir \/s \/q/g) ?? []).length;
        if (rmdirCount !== 1) return `FAIL: expected exactly one rmdir /s /q, found ${rmdirCount}`;
        const guardIndex = UNINSTALL_BAT.indexOf('findstr /i /c:"\\SubYourVid"');
        const rmdirIndex = UNINSTALL_BAT.indexOf('rmdir /s /q');
        if (guardIndex === -1 || rmdirIndex === -1 || guardIndex > rmdirIndex) {
            return 'FAIL: the rmdir is not gated behind the "\\SubYourVid" path safety check';
        }
        return 'PASS';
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
    console.error(`\nuninstall-matrix FAILED to run: ${error.message}`);
    process.exitCode = 1;
});
