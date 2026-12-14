//! First-run Windows runtime dependencies for the packaged desktop build:
//! `ffmpeg` and `whisper-cli` don't ship with the installer, so this downloads
//! each as a prebuilt zip (reusing `model_download`'s streamed-download
//! primitives), validates it actually is a zip, and unpacks the binary into
//! `./bin/`. Download and extract are each retried a few times with backoff
//! before giving up, since both can flake on a shared connection or a
//! just-written file still locked by an antivirus scan.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use tokio::sync::mpsc::UnboundedSender;

use crate::services::model_download;

const BIN_DIR: &str = "bin";

#[derive(Debug, thiserror::Error)]
pub enum RuntimeDepError {
    #[error(transparent)]
    Download(#[from] model_download::DownloadError),
    #[error(transparent)]
    Io(#[from] std::io::Error),
    #[error("extracting `{0}` failed: {1}")]
    Extract(PathBuf, String),
    #[error("`{0}` did not contain `{1}`")]
    MissingBinary(PathBuf, &'static str),
    #[error("`{0}` is not a valid zip file (corrupt or interrupted download)")]
    CorruptZip(PathBuf),
}

/// Transient first-run steps (download + unzip can both flake on a shared
/// connection or an antivirus scan locking the just-written file): retried a
/// few times with backoff before surfacing the error to the user.
const MAX_ATTEMPTS: u32 = 3;
const RETRY_BACKOFF: std::time::Duration = std::time::Duration::from_secs(2);

pub fn ffmpeg_path() -> PathBuf {
    Path::new(BIN_DIR).join("ffmpeg.exe")
}

pub fn whisper_cli_path() -> PathBuf {
    Path::new(BIN_DIR).join("whisper-cli.exe")
}

/// Packaged installs ship a prebuilt `bin/` next to the exe (see
/// `scripts/make-portable.mjs`'s `bundleWhisperCli`); `app:bootstrap` checks this
/// before ever downloading, so a fresh install with the bundle present needs no
/// internet access and never risks a release zip missing a binary's DLLs.
pub fn bundled_bin_dir() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?;
    let dir = exe.parent()?.join(BIN_DIR);
    dir.is_dir().then_some(dir)
}

/// Copies `binary_name` (and the DLLs beside it) from the packaged install's
/// bundled `bin/` into this run's own `bin/`. Returns `false` without copying
/// anything if the bundle doesn't have `binary_name`.
pub fn install_from_bundle(bundled_dir: &Path, binary_name: &str) -> std::io::Result<bool> {
    let found = bundled_dir.join(binary_name);
    if !found.is_file() {
        return Ok(false);
    }
    install_binary_with_dlls(&found, binary_name, Path::new(BIN_DIR))?;
    Ok(true)
}

/// `app:bootstrap` skips re-downloading a binary once this is true. Checking
/// more than existence catches a zero-byte leftover from a disk-full or
/// antivirus-quarantined previous run, which would otherwise be trusted
/// forever and only fail later, confusingly, when something tries to run it.
pub fn is_installed(path: &Path) -> bool {
    std::fs::metadata(path).is_ok_and(|metadata| metadata.len() > 0)
}

pub async fn ensure_binary(
    url: &str,
    binary_name: &'static str,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<(), RuntimeDepError> {
    std::fs::create_dir_all(BIN_DIR)?;
    let zip = Path::new(BIN_DIR).join(format!("{binary_name}.download.zip"));
    let part = Path::new(BIN_DIR).join(format!("{binary_name}.download.zip.part"));

    let mut last_error = None;
    for attempt in 1..=MAX_ATTEMPTS {
        match try_install(url, binary_name, &zip, &part, updates.clone()).await {
            Ok(()) => return Ok(()),
            Err(error) => {
                let _ = std::fs::remove_file(&part);
                let _ = std::fs::remove_file(&zip);
                let _ = std::fs::remove_dir_all(zip.with_extension("extracted"));
                if attempt == MAX_ATTEMPTS {
                    last_error = Some(error);
                    break;
                }
                tokio::time::sleep(RETRY_BACKOFF * attempt).await;
                last_error = Some(error);
            }
        }
    }
    Err(last_error.expect("loop always runs at least once and records an error before exiting"))
}

async fn try_install(
    url: &str,
    binary_name: &'static str,
    zip: &Path,
    part: &Path,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<(), RuntimeDepError> {
    let cancelled = AtomicBool::new(false);
    model_download::fetch_file(url, part, zip, &cancelled, updates).await?;

    if !is_valid_zip(zip)? {
        return Err(RuntimeDepError::CorruptZip(zip.to_path_buf()));
    }

    let extracted = extract(zip).await?;
    let found = find_file(&extracted, binary_name)
        .ok_or_else(|| RuntimeDepError::MissingBinary(zip.to_path_buf(), binary_name))?;
    install_binary_with_dlls(&found, binary_name, Path::new(BIN_DIR))?;

    let _ = std::fs::remove_file(zip);
    let _ = std::fs::remove_dir_all(&extracted);
    Ok(())
}

/// Copies `found` into `dest_dir` as `binary_name`, plus every `*.dll` sitting
/// beside it. A release zip bundles a binary's required DLLs in the same
/// folder (confirmed against whisper.cpp's `b5907` CI build, whose
/// `ggml-cpu-*.dll` runtime-dispatch backends sit next to `whisper-cli.exe`
/// and are picked at runtime by CPU feature) — copying only the named binary
/// silently dropped them, so the binary crashed with `STATUS_DLL_NOT_FOUND`
/// on first use. Sibling `.exe`s (other CLI tools in the same release) are
/// left behind; they're never a DLL dependency of this binary.
fn install_binary_with_dlls(found: &Path, binary_name: &str, dest_dir: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(dest_dir)?;
    std::fs::copy(found, dest_dir.join(binary_name))?;
    let Some(dir) = found.parent() else { return Ok(()) };
    for entry in std::fs::read_dir(dir)?.flatten() {
        let path = entry.path();
        if path.extension().is_some_and(|ext| ext.eq_ignore_ascii_case("dll")) {
            std::fs::copy(&path, dest_dir.join(entry.file_name()))?;
        }
    }
    Ok(())
}

/// Checks the zip local-file-header magic bytes so a truncated download or an
/// HTML error page served with a 200 status (e.g. a GitHub rate limit or an
/// expired release asset) fails fast with a clear error instead of reaching
/// `Expand-Archive`, which reports the same failure far less legibly.
fn is_valid_zip(path: &Path) -> std::io::Result<bool> {
    use std::io::Read;
    let mut header = [0u8; 4];
    let mut file = std::fs::File::open(path)?;
    if file.read(&mut header)? < 4 {
        return Ok(false);
    }
    // PK\x03\x04 (normal entry) or PK\x05\x06 (empty archive).
    Ok(header[..2] == *b"PK" && (header[2..4] == [3, 4] || header[2..4] == [5, 6]))
}

/// Shells out to `Expand-Archive` rather than adding a zip-handling dependency
/// for what is otherwise a one-time, first-run-only unpack.
async fn extract(zip: &Path) -> Result<PathBuf, RuntimeDepError> {
    let dest = zip.with_extension("extracted");
    let _ = std::fs::remove_dir_all(&dest);
    let status = tokio::process::Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command"])
        .arg(format!(
            "Expand-Archive -LiteralPath '{}' -DestinationPath '{}' -Force",
            powershell_literal(zip),
            powershell_literal(&dest),
        ))
        .status()
        .await?;
    if !status.success() {
        return Err(RuntimeDepError::Extract(
            zip.to_path_buf(),
            format!("Expand-Archive exited with {status}"),
        ));
    }
    Ok(dest)
}

fn powershell_literal(path: &Path) -> String {
    path.to_string_lossy().replace('\'', "''")
}

/// Recursively searches `dir` for a file named `name` (case-insensitive, as
/// Windows filenames are), since each build zips its binary inside an
/// unpredictable version-named subfolder.
fn find_file(dir: &Path, name: &str) -> Option<PathBuf> {
    let mut subdirs = Vec::new();
    for entry in std::fs::read_dir(dir).ok()?.flatten() {
        let path = entry.path();
        if path.is_dir() {
            subdirs.push(path);
        } else if path.file_name().is_some_and(|found| found.eq_ignore_ascii_case(name)) {
            return Some(path);
        }
    }
    subdirs.into_iter().find_map(|subdir| find_file(&subdir, name))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scratch_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("syv-runtime-deps-test-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn install_binary_with_dlls_copies_sibling_dlls_but_not_sibling_exes() {
        let root = scratch_dir("install-dlls");
        std::fs::write(root.join("whisper-cli.exe"), b"exe").unwrap();
        std::fs::write(root.join("ggml.dll"), b"dll").unwrap();
        std::fs::write(root.join("bench.exe"), b"unrelated").unwrap();
        let dest = root.join("dest");

        install_binary_with_dlls(&root.join("whisper-cli.exe"), "whisper-cli.exe", &dest).unwrap();

        assert!(dest.join("whisper-cli.exe").exists());
        assert!(dest.join("ggml.dll").exists());
        assert!(!dest.join("bench.exe").exists());
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn find_file_locates_a_binary_inside_a_nested_version_folder() {
        let root = scratch_dir("nested");
        let nested = root.join("ffmpeg-master-latest-win64-gpl").join("bin");
        std::fs::create_dir_all(&nested).unwrap();
        std::fs::write(nested.join("ffmpeg.exe"), b"stub").unwrap();

        let found = find_file(&root, "ffmpeg.exe");

        assert_eq!(found, Some(nested.join("ffmpeg.exe")));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn find_file_matches_the_name_case_insensitively() {
        let root = scratch_dir("case");
        std::fs::write(root.join("Whisper-CLI.EXE"), b"stub").unwrap();

        let found = find_file(&root, "whisper-cli.exe");

        assert_eq!(found, Some(root.join("Whisper-CLI.EXE")));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn find_file_returns_none_when_absent() {
        let root = scratch_dir("missing");

        assert_eq!(find_file(&root, "ffmpeg.exe"), None);
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_valid_zip_accepts_a_real_zip_header() {
        let root = scratch_dir("zip-ok");
        let path = root.join("x.zip");
        std::fs::write(&path, [b'P', b'K', 3, 4, 0, 0]).unwrap();

        assert!(is_valid_zip(&path).unwrap());
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_valid_zip_rejects_an_html_error_page_saved_as_zip() {
        let root = scratch_dir("zip-html");
        let path = root.join("x.zip");
        std::fs::write(&path, b"<!DOCTYPE html><html>rate limited</html>").unwrap();

        assert!(!is_valid_zip(&path).unwrap());
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_installed_rejects_a_zero_byte_leftover() {
        let root = scratch_dir("installed-zero");
        let path = root.join("ffmpeg.exe");
        std::fs::write(&path, []).unwrap();

        assert!(!is_installed(&path));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_installed_accepts_a_nonempty_file() {
        let root = scratch_dir("installed-ok");
        let path = root.join("ffmpeg.exe");
        std::fs::write(&path, b"stub").unwrap();

        assert!(is_installed(&path));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_installed_rejects_a_missing_file() {
        let root = scratch_dir("installed-missing");

        assert!(!is_installed(&root.join("ffmpeg.exe")));
        let _ = std::fs::remove_dir_all(&root);
    }

    #[test]
    fn is_valid_zip_rejects_a_truncated_file() {
        let root = scratch_dir("zip-short");
        let path = root.join("x.zip");
        std::fs::write(&path, *b"PK").unwrap();

        assert!(!is_valid_zip(&path).unwrap());
        let _ = std::fs::remove_dir_all(&root);
    }
}
