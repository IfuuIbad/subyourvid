// Packages a zero-checkout Windows build: a release binary plus the public/
// assets and view template it reads at runtime, a `start.bat` that creates a
// per-machine data directory under %LOCALAPPDATA% on first run (so the
// install folder itself can be read-only), and a zip + SHA256 for the result.
//
// Run: npm run make:portable
// Output: dist/SubYourVid-win64/ and dist/SubYourVid-win64.zip (+ .sha256)
import { createHash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const APP_DIR = path.join(DIST, 'SubYourVid-win64');
const ZIP_PATH = path.join(DIST, 'SubYourVid-win64.zip');

// Local Vulkan-enabled whisper.cpp build (see docs/qa/gpu-benchmark.md) to bundle
// instead of having first-run download the old CPU-only release. Override with
// WHISPER_CPP_DIR on a machine without that build; packaging still succeeds and
// app:bootstrap's existing download falls back to the CPU-only release as before.
const WHISPER_CPP_DIR = process.env.WHISPER_CPP_DIR ?? 'C:\\Users\\paimon\\AppData\\Local\\Programs\\whisper.cpp';
const WHISPER_RUNTIME_FILES = [
    'whisper-cli.exe',
    'whisper.dll',
    'ggml.dll',
    'ggml-base.dll',
    'ggml-cpu.dll',
    'ggml-vulkan.dll',
];

// Optional local copy of the Vulkan loader (`vulkan-1.dll`) to bundle next to
// whisper-cli.exe. ggml-vulkan.dll statically imports this, and it normally
// ships with the GPU driver rather than whisper.cpp, so a machine with no
// Vulkan-capable driver at all would otherwise hard-crash whisper-cli instead
// of falling back to CPU (see `vulkan_loader_available` in
// `src/services/whisper.rs`). There is no default path here, unlike
// WHISPER_CPP_DIR: sourcing a pinned, hash-verified copy of the official
// LunarG/Khronos redistributable is not wired up yet, so this only bundles a
// copy you already have and trust, and records its sha256 so it can be
// checked later.
const VULKAN_LOADER_DLL = process.env.VULKAN_LOADER_DLL;

function run(command, args) {
    console.log(`\n$ ${command} ${args.join(' ')}`);
    const result = spawnSync(command, args, { cwd: ROOT, stdio: 'inherit', shell: true });
    if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
}

export const ENV_EXAMPLE = `APP_NAME=SubYourVid
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=http://127.0.0.1:8000

LOG_CHANNEL=stderr
LOG_LEVEL=info

DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc&journal_mode=wal&synchronous=normal

SERVER_HOST=127.0.0.1
SERVER_PORT=8000

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_CONNECTION=
SESSION_TABLE=sessions

CACHE_STORE=database
DB_CACHE_CONNECTION=
DB_CACHE_TABLE=cache
DB_CACHE_LOCK_CONNECTION=
DB_CACHE_LOCK_TABLE=cache_locks

QUEUE_CONNECTION=database
DB_QUEUE_CONNECTION=
DB_QUEUE_TABLE=jobs
DB_QUEUE=default
DB_QUEUE_FAILED_CONNECTION=
DB_QUEUE_FAILED_TABLE=failed_jobs

BCRYPT_ROUNDS=12

BROADCAST_CONNECTION=log

FILESYSTEM_DISK=local

MAIL_MAILER=log
MAIL_FROM_ADDRESS=hello@example.com
MAIL_FROM_NAME="\${APP_NAME}"

WHISPER_CPP_BIN=bin/whisper-cli.exe
WHISPER_MODELS_DIR=storage/app/models

INERTIA_SSR=false
`;

// `app:bootstrap` overwrites DATABASE_URL/WHISPER_CPP_BIN with absolute paths
// on first run (see src/console/bootstrap.rs); `key:generate` only runs once,
// guarded by `.env`'s absence, so re-running start.bat never touches an
// existing key or database.
const START_BAT = `@echo off
setlocal EnableDelayedExpansion

set "INSTALL_DIR=%~dp0"
if not defined SUBYOURVID_DATA_DIR set "SUBYOURVID_DATA_DIR=%LOCALAPPDATA%\\SubYourVid"
set "DATA_DIR=%SUBYOURVID_DATA_DIR%"
set "EXE=%INSTALL_DIR%subyourvid.exe"
if not defined SERVER_PORT set "SERVER_PORT=8000"

rem Drop the internet Mark-of-the-Web this folder's files got from being
rem extracted from a downloaded zip, so SmartScreen does not prompt on first
rem launch (see README-USER.txt). Best-effort: ignored on volumes that don't
rem support alternate data streams.
powershell -NoProfile -NonInteractive -Command "Get-ChildItem -LiteralPath '%INSTALL_DIR%' -Recurse -File | Unblock-File -ErrorAction SilentlyContinue" >nul 2>&1

rem A server already answering on this port is either an earlier SubYourVid
rem instance (just reopen the browser) or an unrelated program (fail with a
rem clear message instead of starting a server nobody will be able to reach).
for /f "delims=" %%P in ('powershell -NoProfile -NonInteractive -Command "(Test-NetConnection -ComputerName 127.0.0.1 -Port %SERVER_PORT% -WarningAction SilentlyContinue).TcpTestSucceeded"') do set "PORT_BUSY=%%P"
if /i "%PORT_BUSY%"=="True" (
    for /f "delims=" %%S in ('powershell -NoProfile -NonInteractive -Command "try { (Invoke-WebRequest -Uri 'http://127.0.0.1:%SERVER_PORT%/up' -UseBasicParsing -TimeoutSec 2).StatusCode } catch { 0 }"') do set "UP_STATUS=%%S"
    if "!UP_STATUS!"=="200" (
        echo SubYourVid is already running.
        start "" "http://127.0.0.1:%SERVER_PORT%"
        exit /b 0
    )
    echo.
    echo Port %SERVER_PORT% sedang dipakai program lain, jadi SubYourVid tidak bisa dijalankan.
    echo Port %SERVER_PORT% is already in use by another program, so SubYourVid cannot start.
    echo.
    echo Tutup program itu lalu jalankan start.bat lagi, atau pakai port lain:
    echo Close that program and run start.bat again, or use a different port:
    echo   set SERVER_PORT=8001 ^&^& start.bat
    pause
    exit /b 1
)

if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"

robocopy "%INSTALL_DIR%public" "%DATA_DIR%\\public" /E /NFL /NDL /NJH /NJS /NP >nul
if %errorlevel% geq 8 goto :error
robocopy "%INSTALL_DIR%resources" "%DATA_DIR%\\resources" /E /NFL /NDL /NJH /NJS /NP >nul
if %errorlevel% geq 8 goto :error
copy /Y "%INSTALL_DIR%.env.example" "%DATA_DIR%\\.env.example" >nul

cd /d "%DATA_DIR%"

if not exist "%DATA_DIR%\\.env" (
    echo Setting up SubYourVid for the first time...
    "%EXE%" key:generate
    if errorlevel 1 goto :error
)

"%EXE%" app:bootstrap
if errorlevel 1 goto :error

"%EXE%" migrate --force
if errorlevel 1 goto :error

set "PATH=%DATA_DIR%\\bin;%PATH%"

start "SubYourVid - server" "%EXE%"
start "SubYourVid - queue worker" "%EXE%" queue:work

echo Waiting for SubYourVid to start...
timeout /t 3 /nobreak >nul

start "" "http://127.0.0.1:%SERVER_PORT%"

echo.
echo SubYourVid is running at http://127.0.0.1:%SERVER_PORT%
echo Close the two console windows above to stop it.
endlocal
exit /b 0

:error
echo.
echo Terjadi masalah saat menyiapkan SubYourVid. Lihat pesan di atas.
echo Jika pesannya soal koneksi internet atau unduhan, cek internet lalu jalankan start.bat lagi.
pause
exit /b 1
`;

// Cleans up what a folder delete alone can't reach: the running server/queue
// process, %LOCALAPPDATA%\SubYourVid data, and any shortcut - the install
// folder itself is left for the user to delete by hand (see README-USER.txt).
// Matches processes by exact exe path (never by bare image name) so it only
// ever touches this install's own server/queue/launcher, never an unrelated
// program that happens to share a name.
export const UNINSTALL_BAT = `@echo off
setlocal EnableDelayedExpansion

set "INSTALL_DIR=%~dp0"
if not defined SUBYOURVID_DATA_DIR set "SUBYOURVID_DATA_DIR=%LOCALAPPDATA%\\SubYourVid"
set "DATA_DIR=%SUBYOURVID_DATA_DIR%"
if not defined SUBYOURVID_BACKUP_DIR set "SUBYOURVID_BACKUP_DIR=%USERPROFILE%\\Desktop"
set "BACKUP_ZIP=%SUBYOURVID_BACKUP_DIR%\\SubYourVid-backup.zip"

echo SubYourVid - Uninstall / Hapus SubYourVid
echo ==========================================
echo.
echo Ini akan menghentikan SubYourVid yang sedang berjalan, lalu menawarkan
echo untuk menghapus folder data pribadi kamu. Folder instalasi ini sendiri
echo TIDAK dihapus otomatis - hapus manual lewat Explorer kalau mau.
echo This will stop SubYourVid if it's running, then offer to delete your
echo personal data folder. This install folder itself is NOT deleted
echo automatically - delete it manually via Explorer if you want.
echo.
set /p "CONFIRM=Lanjutkan? / Continue? (Y/N): "
if /i not "%CONFIRM%"=="Y" (
    echo Dibatalkan. / Cancelled.
    exit /b 0
)

echo.
echo Menghentikan proses SubYourVid... / Stopping SubYourVid processes...
set "STOPPED=0"
rem The "< nul" on each PowerShell call stops it from inheriting this batch's
rem own stdin, so it can never eat one of the Y/N answers waiting to be read.
for /f "delims=" %%P in ('powershell -NoProfile -NonInteractive -Command "Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '%INSTALL_DIR%*' } | Select-Object -ExpandProperty Id" ^<nul') do (
    taskkill /PID %%P >nul 2>&1
    set "STOPPED=1"
)
if "%STOPPED%"=="1" (
    timeout /t 2 /nobreak >nul
    for /f "delims=" %%P in ('powershell -NoProfile -NonInteractive -Command "Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '%INSTALL_DIR%*' } | Select-Object -ExpandProperty Id" ^<nul') do (
        taskkill /PID %%P /F >nul 2>&1
    )
    echo Proses dihentikan. / Processes stopped.
) else (
    echo Tidak ada proses yang berjalan. / No processes were running.
)

set "REMOVED_SHORTCUT=0"
if exist "%USERPROFILE%\\Desktop\\SubYourVid.lnk" (
    del /q "%USERPROFILE%\\Desktop\\SubYourVid.lnk"
    set "REMOVED_SHORTCUT=1"
)
if exist "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\SubYourVid.lnk" (
    del /q "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\SubYourVid.lnk"
    set "REMOVED_SHORTCUT=1"
)
if "%REMOVED_SHORTCUT%"=="1" (
    echo Shortcut dihapus. / Shortcut removed.
) else (
    echo Tidak ada shortcut yang ditemukan. / No shortcuts found.
)

if not exist "%DATA_DIR%" (
    echo.
    echo Tidak ada folder data untuk dihapus di %DATA_DIR%.
    echo No data folder to remove at %DATA_DIR%.
    goto :done
)

echo.
echo Folder data kamu ada di: %DATA_DIR%
echo Your data folder is at: %DATA_DIR%
echo Isinya: database proyek, video yang diunggah, dan model AI ^(bisa beberapa GB^).
echo It contains: your project database, uploaded videos, and AI models ^(can be several GB^).
echo.
set /p "WIPE=Hapus folder data ini juga? / Also delete this data folder? (Y/N): "
if /i not "%WIPE%"=="Y" (
    echo Folder data tetap ada di %DATA_DIR%.
    echo Data folder left in place at %DATA_DIR%.
    goto :done
)

set /p "BACKUP=Cadangkan video proyek dulu ke %BACKUP_ZIP%? / Back up your project videos to %BACKUP_ZIP% first? (Y/N): "
if /i "%BACKUP%"=="Y" (
    powershell -NoProfile -NonInteractive -Command "if (Test-Path '%DATA_DIR%\\storage\\app\\videos\\*') { Compress-Archive -Path '%DATA_DIR%\\storage\\app\\videos\\*' -DestinationPath '%BACKUP_ZIP%' -Force }"
    if exist "%BACKUP_ZIP%" (
        echo Video dicadangkan ke %BACKUP_ZIP%. / Videos backed up to %BACKUP_ZIP%.
    ) else (
        echo Tidak ada video proyek untuk dicadangkan. / No project videos to back up.
    )
)

echo.
echo PERMANEN: ini akan menghapus %DATA_DIR% dan semua isinya.
echo PERMANENT: this will delete %DATA_DIR% and everything in it.
set /p "FINAL=Ketik YES untuk konfirmasi / Type YES to confirm: "
if not "%FINAL%"=="YES" (
    echo Dibatalkan. Folder data tetap ada. / Cancelled. Data folder left in place.
    goto :done
)

rem Only ever rmdir a path that clearly names "...\\SubYourVid" under a
rem per-user root, so a bad or empty SUBYOURVID_DATA_DIR override can never
rem turn this into deleting a drive root or an unrelated parent folder.
echo "%DATA_DIR%" | findstr /i /c:"\\SubYourVid" >nul
if errorlevel 1 (
    echo Jalur folder data tidak biasa, dibatalkan demi keamanan: %DATA_DIR%
    echo Data folder path looks unexpected, cancelled for safety: %DATA_DIR%
    goto :done
)

rmdir /s /q "%DATA_DIR%"
echo Folder data dihapus: %DATA_DIR%
echo Data folder deleted: %DATA_DIR%

:done
echo.
echo Selesai. / Done.
endlocal
exit /b 0
`;

const readmeUser = (whisperBundled) => `SubYourVid - Baca Dulu
======================

Cara menjalankan:
1. Ekstrak folder ini ke mana saja (Desktop, Downloads, dll).
2. Klik dua kali "SubYourVid Launcher.exe".
3. Jendela SubYourVid akan terbuka dan menunjukkan progres persiapan (saat
   pertama kali) atau status server. Browser akan terbuka otomatis ke
   SubYourVid begitu siap.

Yang terjadi di belakang layar (sekali saja, saat pertama kali dijalankan):
- SubYourVid membuat folder data pribadi di %LOCALAPPDATA%\\SubYourVid
  (database, video yang diunggah, dan model AI disimpan di sana, bukan di
  folder ini, jadi folder ini aman untuk dipindah atau diperbarui).
${
    whisperBundled
        ? '- whisper-cli (untuk transkrip, sudah mendukung akselerasi GPU/Vulkan) sudah\n  ada di dalam paket ini - tidak perlu diunduh. SubYourVid mengunduh satu\n  program pendukung untuk ekspor video: ffmpeg (sekitar 150 MB). Unduhan ini\n  butuh koneksi internet dan hanya terjadi sekali.'
        : '- SubYourVid mengunduh dua program pendukung yang diperlukan untuk transkrip\n  dan ekspor video: ffmpeg dan whisper-cli (sekitar 200 MB total). Unduhan ini\n  butuh koneksi internet dan hanya terjadi sekali.'
}

Menjalankan lagi:
- Klik dua kali "SubYourVid Launcher.exe" lagi. Kali ini akan jauh lebih cepat karena
  semua sudah terpasang.

Menutup aplikasi:
- Klik tombol "Stop" di jendela SubYourVid, atau klik kanan ikon SubYourVid
  di system tray dan pilih "Keluar". Menutup jendela dengan tombol × hanya
  menyembunyikannya ke tray — server tetap berjalan supaya proses yang
  sedang berjalan (ekspor video, dll) tidak terputus.

Untuk pengguna tingkat lanjut:
- "start.bat" masih tersedia di folder ini dan menjalankan SubYourVid lewat
  command prompt biasa, kalau kamu ingin melihat log secara langsung.

Cara uninstall / How to uninstall:
- Jalankan "Uninstall SubYourVid.bat" di folder ini. Ini menghentikan
  SubYourVid yang sedang berjalan, lalu menawarkan untuk menghapus folder
  data pribadi kamu di %LOCALAPPDATA%\\SubYourVid (database, video, model AI)
  - dengan opsi mencadangkan video proyek ke Desktop dulu. Setelah itu,
  tinggal hapus folder instalasi ini sendiri (drag ke Recycle Bin, atau
  Shift+Delete) - tidak ada entri di "Apps & Features" karena ini aplikasi
  portable, tanpa installer.
- Run "Uninstall SubYourVid.bat" in this folder. It stops SubYourVid if it's
  running, then offers to delete your personal data folder at
  %LOCALAPPDATA%\\SubYourVid (database, videos, AI models) - with an option
  to back up your project videos to the Desktop first. After that, just
  delete this install folder yourself (drag to Recycle Bin, or Shift+Delete)
  - there's no "Apps & Features" entry since this is a portable app with no
  installer.

Muncul "Windows protected your PC" (layar biru dari Windows SmartScreen)?
- Ini normal untuk program baru yang belum dikenal Windows, bukan tanda virus.
  Klik "More info", lalu klik "Run anyway" untuk melanjutkan.
- This is normal for a new, unrecognized program, not a sign of a virus.
  Click "More info", then "Run anyway" to continue.

Muncul pesan "port sedang dipakai program lain" / "already in use"?
- Program lain (atau SubYourVid yang belum ditutup dengan benar) sedang
  memakai port 8000. Tutup program itu lalu jalankan start.bat lagi, atau
  jalankan dengan port lain: buka Command Prompt di folder ini, ketik
  "set SERVER_PORT=8001" lalu "start.bat".
- Another program (or an unclosed SubYourVid) is using port 8000. Close it
  and run start.bat again, or use a different port as shown above.

Unduhan gagal karena koneksi internet terputus?
- start.bat akan menampilkan pesan error dan berhenti. Cek koneksi internet,
  lalu jalankan start.bat lagi - unduhan yang sudah selesai sebagian akan
  diulang, tidak akan membuat instalasi rusak.
- If the one-time download fails partway, start.bat stops with an error.
  Check your internet connection and run start.bat again; it's safe to retry
  as many times as needed.

Butuh bantuan?
- Jika SubYourVid menampilkan pesan error, catat pesannya (tombol "Salin Log"
  di jendela error) dan laporkan ke tim pengembang beserta isi file di
  %LOCALAPPDATA%\\SubYourVid\\storage\\logs.
- Jika pesan errornya menyebut ".env" atau "DATABASE_URL" ("the environment is
  invalid: .env line ... is invalid"), ini masalah karakter pada path (biasanya
  jalur pengguna Windows yang mengandung spasi). Laporkan ke tim pengembang;
  jangan edit file .env secara manual kecuali diarahkan oleh tim pengembang.
`;

async function copyIfExists(from, to) {
    if (!existsSync(from)) return;
    await fs.cp(from, to, { recursive: true });
}

// Bundles the local Vulkan whisper-cli build into `bin/` so first-run skips its download entirely.
async function bundleWhisperCli() {
    const missing = WHISPER_RUNTIME_FILES.filter((file) => !existsSync(path.join(WHISPER_CPP_DIR, file)));
    if (missing.length > 0) {
        console.log(`\nSkipping whisper-cli bundling: ${WHISPER_CPP_DIR} is missing ${missing.join(', ')}.`);
        console.log('First run will download the CPU-only release instead (see src/console/bootstrap.rs).');
        return false;
    }

    const binDir = path.join(APP_DIR, 'bin');
    await fs.mkdir(binDir, { recursive: true });
    for (const file of WHISPER_RUNTIME_FILES) {
        await fs.copyFile(path.join(WHISPER_CPP_DIR, file), path.join(binDir, file));
    }
    console.log(`\nBundled Vulkan whisper-cli from ${WHISPER_CPP_DIR} into ${binDir}`);
    return true;
}

// Bundles a locally supplied vulkan-1.dll (see VULKAN_LOADER_DLL above) next to whisper-cli.exe.
async function bundleVulkanLoader() {
    if (!VULKAN_LOADER_DLL || !existsSync(VULKAN_LOADER_DLL)) {
        console.log(
            '\nSkipping vulkan-1.dll bundling: set VULKAN_LOADER_DLL to a local copy to cover machines ' +
                'with a GPU driver missing the Vulkan loader. GPU still works via the system-wide copy when present.',
        );
        return null;
    }

    const binDir = path.join(APP_DIR, 'bin');
    await fs.mkdir(binDir, { recursive: true });
    const dest = path.join(binDir, 'vulkan-1.dll');
    await fs.copyFile(VULKAN_LOADER_DLL, dest);
    const digest = await sha256(dest);
    await fs.writeFile(path.join(binDir, 'vulkan-1.dll.sha256'), `${digest}  vulkan-1.dll\n`);
    console.log(`\nBundled vulkan-1.dll from ${VULKAN_LOADER_DLL} (sha256 ${digest})`);
    return digest;
}

async function sha256(filePath) {
    const hash = createHash('sha256');
    await new Promise((resolve, reject) => {
        const stream = createReadStream(filePath);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', resolve);
        stream.on('error', reject);
    });
    return hash.digest('hex');
}

async function main() {
    run('cargo', ['build', '--release']);
    run('npm', ['run', 'build']);

    await fs.rm(APP_DIR, { recursive: true, force: true });
    await fs.mkdir(APP_DIR, { recursive: true });

    await fs.copyFile(path.join(ROOT, 'target', 'release', 'subyourvid.exe'), path.join(APP_DIR, 'subyourvid.exe'));
    // User-facing double-click target — renamed from the build's `subyourvid-launcher.exe`
    // since beta users look for an app named after the product, not an internal binary name.
    // Must differ from `subyourvid.exe` by more than case: Windows paths are
    // case-insensitive, so "SubYourVid.exe" would silently overwrite the server binary.
    await fs.copyFile(
        path.join(ROOT, 'target', 'release', 'subyourvid-launcher.exe'),
        path.join(APP_DIR, 'SubYourVid Launcher.exe'),
    );
    await copyIfExists(path.join(ROOT, 'public'), path.join(APP_DIR, 'public'));
    await fs.mkdir(path.join(APP_DIR, 'resources', 'views'), { recursive: true });
    await fs.copyFile(
        path.join(ROOT, 'resources', 'views', 'app.html'),
        path.join(APP_DIR, 'resources', 'views', 'app.html'),
    );

    const whisperBundled = await bundleWhisperCli();
    await bundleVulkanLoader();

    await fs.writeFile(path.join(APP_DIR, '.env.example'), ENV_EXAMPLE);
    await fs.writeFile(path.join(APP_DIR, 'start.bat'), START_BAT);
    await fs.writeFile(path.join(APP_DIR, 'Uninstall SubYourVid.bat'), UNINSTALL_BAT);
    await fs.writeFile(path.join(APP_DIR, 'README-USER.txt'), readmeUser(whisperBundled));

    await fs.rm(ZIP_PATH, { force: true });
    run('powershell', [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${APP_DIR}\\*' -DestinationPath '${ZIP_PATH}' -Force`,
    ]);

    const digest = await sha256(ZIP_PATH);
    await fs.writeFile(`${ZIP_PATH}.sha256`, `${digest}  SubYourVid-win64.zip\n`);

    console.log(`\nPackaged: ${APP_DIR}`);
    console.log(`Zipped:   ${ZIP_PATH}`);
    console.log(`SHA256:   ${digest}`);
}

// Guarded so `scripts/install-matrix.mjs` can import ENV_EXAMPLE without
// triggering a full package build as a side effect of the import.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    main().catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
}
