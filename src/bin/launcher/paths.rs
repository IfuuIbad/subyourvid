//! Per-machine data directory handling, mirroring `start.bat`: the install folder
//! (wherever the portable zip was extracted) stays read-only, all state lives under
//! `%LOCALAPPDATA%\SubYourVid` (or `SUBYOURVID_DATA_DIR` for development/testing).

use std::io;
use std::path::{Path, PathBuf};

pub fn install_dir() -> PathBuf {
    std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(Path::to_path_buf))
        .unwrap_or_else(|| PathBuf::from("."))
}

pub fn data_dir() -> PathBuf {
    if let Some(dir) = std::env::var_os("SUBYOURVID_DATA_DIR") {
        return PathBuf::from(dir);
    }
    let local_app_data = std::env::var_os("LOCALAPPDATA").unwrap_or_else(|| "C:\\".into());
    Path::new(&local_app_data).join("SubYourVid")
}

/// Copies `public/`, `resources/` and `.env.example` from the install dir into the data
/// dir, same as `start.bat`'s `robocopy`/`copy` calls — run on every launch so an updated
/// install picks up new frontend assets without a manual data-dir reset.
pub fn sync_assets(install_dir: &Path, data_dir: &Path) -> io::Result<()> {
    std::fs::create_dir_all(data_dir)?;
    copy_dir_recursive(&install_dir.join("public"), &data_dir.join("public"))?;
    copy_dir_recursive(&install_dir.join("resources"), &data_dir.join("resources"))?;
    let env_example = install_dir.join(".env.example");
    if env_example.exists() {
        std::fs::copy(&env_example, data_dir.join(".env.example"))?;
    }
    Ok(())
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> io::Result<()> {
    if !src.exists() {
        return Ok(());
    }
    std::fs::create_dir_all(dst)?;
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let dst_path = dst.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir_recursive(&entry.path(), &dst_path)?;
        } else {
            std::fs::copy(entry.path(), dst_path)?;
        }
    }
    Ok(())
}

/// Reads `SERVER_HOST`/`SERVER_PORT` out of the data dir's `.env`, falling back to the
/// same default the packaged `.env.example` ships (see `scripts/make-portable.mjs`).
pub fn server_url(data_dir: &Path) -> String {
    let contents = std::fs::read_to_string(data_dir.join(".env")).unwrap_or_default();
    let host = env_value(&contents, "SERVER_HOST").unwrap_or_else(|| "127.0.0.1".to_string());
    let port = env_value(&contents, "SERVER_PORT").unwrap_or_else(|| "8000".to_string());
    format!("http://{host}:{port}")
}

fn env_value(contents: &str, key: &str) -> Option<String> {
    let prefix = format!("{key}=");
    contents
        .lines()
        .find(|line| line.trim_start().starts_with(&prefix))
        .map(|line| line.trim_start()[prefix.len()..].trim().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn server_url_reads_host_and_port_from_env() {
        let dir = std::env::temp_dir().join(format!("syv-launcher-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(
            dir.join(".env"),
            "APP_NAME=SubYourVid\nSERVER_HOST=127.0.0.1\nSERVER_PORT=8042\n",
        )
        .unwrap();

        assert_eq!(server_url(&dir), "http://127.0.0.1:8042");

        std::fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn server_url_defaults_when_env_is_missing() {
        let dir = std::env::temp_dir().join(format!("syv-launcher-test-missing-{}", std::process::id()));

        assert_eq!(server_url(&dir), "http://127.0.0.1:8000");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
