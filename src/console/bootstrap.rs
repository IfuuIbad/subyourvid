//! One idempotent first-run step for the packaged Windows build: creates the
//! storage directories, downloads `ffmpeg`/`whisper-cli` if missing, and
//! points `.env`'s `DATABASE_URL`/`WHISPER_CPP_BIN` at this machine's absolute
//! data directory. `start.bat` runs this once per launch, before `migrate`.

use laravel::config::Section;
use laravel::console::{Console, command};
use tokio::sync::mpsc::{UnboundedReceiver, unbounded_channel};

use crate::config::services::RuntimeDeps;
use crate::services::runtime_deps;

#[command("app:bootstrap")]
pub async fn bootstrap(config: Section<RuntimeDeps>, console: &mut Console) -> laravel::Result<()> {
    for dir in ["storage/app", "storage/app/models", "storage/logs", "bin"] {
        std::fs::create_dir_all(dir)?;
    }

    if runtime_deps::is_installed(&runtime_deps::ffmpeg_path()) {
        console.info("ffmpeg already installed.");
    } else {
        let (updates, progress) = unbounded_channel();
        let (result, drawn) = tokio::join!(
            runtime_deps::ensure_binary(&config.ffmpeg_url, "ffmpeg.exe", updates),
            draw(progress, console, "ffmpeg"),
        );
        drawn?;
        result?;
    }

    if runtime_deps::is_installed(&runtime_deps::whisper_cli_path()) {
        console.info("whisper-cli already installed.");
    } else {
        let (updates, progress) = unbounded_channel();
        let (result, drawn) = tokio::join!(
            runtime_deps::ensure_binary(&config.whisper_cli_url, "whisper-cli.exe", updates),
            draw(progress, console, "whisper-cli"),
        );
        drawn?;
        result?;
    }

    patch_env_paths()?;

    console.success("SubYourVid is ready.");
    Ok(())
}

/// Renders the download bar from the streamed byte counts.
async fn draw(mut updates: UnboundedReceiver<(u64, u64)>, console: &mut Console, name: &str) -> std::io::Result<()> {
    let Some((mut delivered, total)) = updates.recv().await else {
        return Ok(());
    };
    let mut bar = console.progress(total, format!("Downloading {name}..."))?;
    bar.advance(delivered);
    while let Some((bytes, _)) = updates.recv().await {
        bar.advance(bytes - delivered);
        delivered = bytes;
    }
    bar.finish(format!("{name} installed."))
}

/// `DATABASE_URL` and `WHISPER_CPP_BIN` are written as absolute, forward-slash
/// paths so the server and queue-worker processes resolve them the same way
/// regardless of how they were launched.
fn patch_env_paths() -> std::io::Result<()> {
    let cwd = std::env::current_dir()?;
    let base = cwd.to_string_lossy().replace('\\', "/");
    let database_url =
        format!("sqlite://{base}/storage/app/database.sqlite?mode=rwc&journal_mode=wal&synchronous=normal");
    let whisper_bin = format!(
        "{base}/{}",
        runtime_deps::whisper_cli_path().to_string_lossy().replace('\\', "/")
    );

    let contents = std::fs::read_to_string(".env").unwrap_or_default();
    let contents = set_env_line(&contents, "DATABASE_URL", &database_url);
    let contents = set_env_line(&contents, "WHISPER_CPP_BIN", &whisper_bin);
    std::fs::write(".env", contents)
}

fn set_env_line(contents: &str, key: &str, value: &str) -> String {
    let prefix = format!("{key}=");
    let line = format!("{key}={value}");
    if contents
        .lines()
        .any(|existing| existing.trim_start().starts_with(&prefix))
    {
        contents
            .lines()
            .map(|existing| {
                if existing.trim_start().starts_with(&prefix) {
                    line.as_str()
                } else {
                    existing
                }
            })
            .collect::<Vec<_>>()
            .join("\n")
            + "\n"
    } else {
        format!("{contents}{line}\n")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn set_env_line_replaces_an_existing_key() {
        let contents = "APP_NAME=Laravel\nDATABASE_URL=sqlite://old\nAPP_ENV=local\n";

        let updated = set_env_line(contents, "DATABASE_URL", "sqlite://new");

        assert_eq!(updated, "APP_NAME=Laravel\nDATABASE_URL=sqlite://new\nAPP_ENV=local\n");
    }

    #[test]
    fn set_env_line_appends_a_missing_key() {
        let updated = set_env_line("APP_NAME=Laravel\n", "DATABASE_URL", "sqlite://new");

        assert_eq!(updated, "APP_NAME=Laravel\nDATABASE_URL=sqlite://new\n");
    }
}
