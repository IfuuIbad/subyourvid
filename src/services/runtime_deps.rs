//! First-run Windows runtime dependencies for the packaged desktop build:
//! `ffmpeg` and `whisper-cli` don't ship with the installer, so this downloads
//! each as a prebuilt zip (reusing `model_download`'s streamed-download
//! primitives) and unpacks the binary into `./bin/`.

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
}

pub fn ffmpeg_path() -> PathBuf {
    Path::new(BIN_DIR).join("ffmpeg.exe")
}

pub fn whisper_cli_path() -> PathBuf {
    Path::new(BIN_DIR).join("whisper-cli.exe")
}

pub async fn ensure_binary(
    url: &str,
    binary_name: &'static str,
    updates: UnboundedSender<(u64, u64)>,
) -> Result<(), RuntimeDepError> {
    std::fs::create_dir_all(BIN_DIR)?;
    let zip = Path::new(BIN_DIR).join(format!("{binary_name}.download.zip"));
    let part = Path::new(BIN_DIR).join(format!("{binary_name}.download.zip.part"));
    let cancelled = AtomicBool::new(false);
    model_download::fetch_file(url, &part, &zip, &cancelled, updates).await?;

    let extracted = extract(&zip).await?;
    let found =
        find_file(&extracted, binary_name).ok_or_else(|| RuntimeDepError::MissingBinary(zip.clone(), binary_name))?;
    std::fs::copy(&found, Path::new(BIN_DIR).join(binary_name))?;

    let _ = std::fs::remove_file(&zip);
    let _ = std::fs::remove_dir_all(&extracted);
    Ok(())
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
}
