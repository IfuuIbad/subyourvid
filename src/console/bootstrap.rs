//! One idempotent first-run step for the packaged Windows build: creates the
//! storage directories, downloads `ffmpeg`/`whisper-cli` if missing, and
//! points `.env`'s `DATABASE_URL`/`WHISPER_CPP_BIN` at this machine's absolute
//! data directory. `start.bat` runs this once per launch, before `migrate`.

use std::path::PathBuf;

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

    ensure_dependency(
        &config.ffmpeg_url,
        "ffmpeg.exe",
        "ffmpeg",
        runtime_deps::ffmpeg_path(),
        console,
    )
    .await?;
    ensure_dependency(
        &config.whisper_cli_url,
        "whisper-cli.exe",
        "whisper-cli",
        runtime_deps::whisper_cli_path(),
        console,
    )
    .await?;

    patch_env_paths()?;

    console.success("SubYourVid is ready.");
    Ok(())
}

/// Installs `binary_name` if `installed_path` is missing: first from the packaged
/// install's own bundled `bin/` (no internet needed, see `runtime_deps::bundled_bin_dir`),
/// falling back to downloading only when nothing is bundled. Reports download progress
/// either as a console bar or, for `subyourvid-launcher` (`SUBYOURVID_MACHINE_PROGRESS=1`),
/// as `STEP`/`PROGRESS` lines on stdout the launcher parses into its own progress bar.
async fn ensure_dependency(
    url: &str,
    binary_name: &'static str,
    display_name: &str,
    installed_path: PathBuf,
    console: &mut Console,
) -> laravel::Result<()> {
    let machine_progress = std::env::var_os("SUBYOURVID_MACHINE_PROGRESS").is_some();

    if installed_path.exists() {
        if machine_progress {
            println!("STEP {display_name} skip");
        } else {
            console.info(format!("{display_name} already installed."));
        }
        return Ok(());
    }

    if let Some(bundled_dir) = runtime_deps::bundled_bin_dir()
        && runtime_deps::install_from_bundle(&bundled_dir, binary_name)?
    {
        if machine_progress {
            println!("STEP {display_name} bundled");
        } else {
            console.info(format!("{display_name} installed from the bundled copy."));
        }
        return Ok(());
    }

    if machine_progress {
        println!("STEP {display_name} start");
        let (updates, progress) = unbounded_channel();
        let (result, _) = tokio::join!(
            runtime_deps::ensure_binary(url, binary_name, updates),
            report_machine_progress(progress, display_name),
        );
        result?;
        println!("STEP {display_name} done");
    } else {
        let (updates, progress) = unbounded_channel();
        let (result, drawn) = tokio::join!(
            runtime_deps::ensure_binary(url, binary_name, updates),
            draw(progress, console, display_name)
        );
        drawn?;
        result?;
    }

    Ok(())
}

async fn report_machine_progress(mut updates: UnboundedReceiver<(u64, u64)>, display_name: &str) {
    while let Some((bytes, total)) = updates.recv().await {
        println!("PROGRESS {display_name} {bytes} {total}");
    }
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
    // Single quotes (not double) so a literal `$` in a Windows username (e.g. `Jane$`) survives
    // dotenvy's `${VAR}` interpolation instead of being silently dropped.
    let line = format!("{key}='{value}'");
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
    use laravel::db::sqlx;

    use super::*;

    #[test]
    fn set_env_line_replaces_an_existing_key() {
        let contents = "APP_NAME=Laravel\nDATABASE_URL=sqlite://old\nAPP_ENV=local\n";

        let updated = set_env_line(contents, "DATABASE_URL", "sqlite://new");

        assert_eq!(
            updated,
            "APP_NAME=Laravel\nDATABASE_URL='sqlite://new'\nAPP_ENV=local\n"
        );
    }

    #[test]
    fn set_env_line_appends_a_missing_key() {
        let updated = set_env_line("APP_NAME=Laravel\n", "DATABASE_URL", "sqlite://new");

        assert_eq!(updated, "APP_NAME=Laravel\nDATABASE_URL='sqlite://new'\n");
    }

    /// A Windows username with a space (e.g. `Budi Santoso`) made this unparseable by dotenvy...
    #[tokio::test]
    async fn set_env_line_survives_a_path_with_a_space_and_a_dollar_sign() {
        let dir = std::env::temp_dir()
            .join("subyourvid-bootstrap-test")
            .join("Jane$ Santoso");
        std::fs::create_dir_all(&dir).unwrap();
        let db_path = format!("{}/database.sqlite", dir.to_string_lossy().replace('\\', "/"));
        let database_url = format!("sqlite://{db_path}?mode=rwc");

        let written = set_env_line("", "DATABASE_URL", &database_url);

        let vars: Vec<(String, String)> = dotenvy::from_read_iter(written.as_bytes())
            .collect::<Result<_, _>>()
            .expect("dotenvy must accept the written line");
        let parsed_url = &vars[0].1;
        assert_eq!(parsed_url, &database_url);

        let options: sqlx::sqlite::SqliteConnectOptions = parsed_url.parse().unwrap();
        let pool = sqlx::SqlitePool::connect_with(options).await.unwrap();
        sqlx::query("SELECT 1").execute(&pool).await.unwrap();
    }
}
