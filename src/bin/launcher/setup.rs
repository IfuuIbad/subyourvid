//! The background worker thread: runs first-run setup (folder prep, `key:generate`,
//! `app:bootstrap`'s ffmpeg/whisper-cli download, `migrate --force`), then spawns and
//! supervises the server + queue worker, reporting every step back to the window via
//! `EventLoopProxy`. Lives on its own thread so the GUI event loop never blocks.

use std::path::Path;
use std::sync::mpsc::{Receiver, RecvTimeoutError};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use tao::event_loop::EventLoopProxy;

use crate::process::{self, ManagedProcess};
use crate::ui::{Panel, Step, StepStatus, UiUpdate};
use crate::{UserEvent, paths};

pub enum WorkerCommand {
    Stop,
    StartAgain,
    Retry,
}

#[derive(Default)]
pub struct Servers {
    server: Option<ManagedProcess>,
    queue: Option<ManagedProcess>,
}

impl Servers {
    pub fn kill_all(&mut self) {
        if let Some(mut process) = self.server.take() {
            process.kill();
        }
        if let Some(mut process) = self.queue.take() {
            process.kill();
        }
    }

    fn any_running(&mut self) -> bool {
        let server_alive = self.server.as_mut().is_some_and(|p| !p.has_exited());
        let queue_alive = self.queue.as_mut().is_some_and(|p| !p.has_exited());
        server_alive || queue_alive
    }

    fn last_log(&self) -> String {
        self.server.as_ref().map(ManagedProcess::log_tail).unwrap_or_default()
    }
}

struct Failure {
    title_id: String,
    title_en: String,
    detail_id: String,
    detail_en: String,
    log: String,
}

impl Failure {
    fn io(step: &str, error: std::io::Error) -> Failure {
        Failure {
            title_id: format!("Gagal menjalankan {step}"),
            title_en: format!("Failed to run {step}"),
            detail_id: "Terjadi kesalahan sistem berkas.".into(),
            detail_en: "A filesystem error occurred.".into(),
            log: error.to_string(),
        }
    }

    fn step(step: &str, stderr_tail: &str) -> Failure {
        Failure {
            title_id: format!("{step} gagal"),
            title_en: format!("{step} failed"),
            detail_id: "Lihat detail teknis di bawah.".into(),
            detail_en: "See the technical details below.".into(),
            log: stderr_tail.to_string(),
        }
    }

    fn server_start(log: &str) -> Failure {
        Failure {
            title_id: "Server gagal dimulai".into(),
            title_en: "Server failed to start".into(),
            detail_id: "SubYourVid tidak merespons di port yang diharapkan.".into(),
            detail_en: "SubYourVid did not respond on the expected port.".into(),
            log: log.to_string(),
        }
    }

    fn crashed(log: &str) -> Failure {
        Failure {
            title_id: "Server berhenti mendadak".into(),
            title_en: "Server stopped unexpectedly".into(),
            detail_id: "Lihat detail teknis di bawah.".into(),
            detail_en: "See the technical details below.".into(),
            log: log.to_string(),
        }
    }
}

enum Phase {
    Setup,
    Running,
    Stopped,
}

pub fn run(proxy: EventLoopProxy<UserEvent>, servers: Arc<Mutex<Servers>>, cmd_rx: Receiver<WorkerCommand>) {
    let mut phase = Phase::Setup;
    loop {
        phase = match phase {
            Phase::Setup => match run_setup_and_spawn(&proxy, &servers) {
                Ok(()) => Phase::Running,
                Err(failure) => {
                    send_error(&proxy, failure);
                    wait_for(&cmd_rx, |cmd| matches!(cmd, WorkerCommand::Retry));
                    Phase::Setup
                }
            },
            Phase::Running => match wait_while_running(&servers, &cmd_rx) {
                RunningOutcome::StoppedByUser => {
                    servers.lock().unwrap().kill_all();
                    send(&proxy, UiUpdate::Panel(Panel::Stopped));
                    Phase::Stopped
                }
                RunningOutcome::Crashed(log) => {
                    send_error(&proxy, Failure::crashed(&log));
                    wait_for(&cmd_rx, |cmd| matches!(cmd, WorkerCommand::Retry));
                    Phase::Setup
                }
            },
            Phase::Stopped => {
                wait_for(&cmd_rx, |cmd| matches!(cmd, WorkerCommand::StartAgain));
                Phase::Setup
            }
        };
    }
}

fn wait_for(cmd_rx: &Receiver<WorkerCommand>, mut predicate: impl FnMut(&WorkerCommand) -> bool) {
    while let Ok(cmd) = cmd_rx.recv() {
        if predicate(&cmd) {
            return;
        }
    }
}

enum RunningOutcome {
    StoppedByUser,
    Crashed(String),
}

fn wait_while_running(servers: &Arc<Mutex<Servers>>, cmd_rx: &Receiver<WorkerCommand>) -> RunningOutcome {
    loop {
        match cmd_rx.recv_timeout(Duration::from_millis(500)) {
            Ok(WorkerCommand::Stop) => return RunningOutcome::StoppedByUser,
            Ok(WorkerCommand::Retry) | Ok(WorkerCommand::StartAgain) => {}
            Err(RecvTimeoutError::Timeout) => {
                let mut guard = servers.lock().unwrap();
                if !guard.any_running() {
                    let log = guard.last_log();
                    guard.kill_all();
                    return RunningOutcome::Crashed(log);
                }
            }
            Err(RecvTimeoutError::Disconnected) => return RunningOutcome::StoppedByUser,
        }
    }
}

fn run_setup_and_spawn(proxy: &EventLoopProxy<UserEvent>, servers: &Arc<Mutex<Servers>>) -> Result<(), Failure> {
    let install_dir = paths::install_dir();
    let data_dir = paths::data_dir();
    let exe = install_dir.join("subyourvid.exe");

    send(proxy, UiUpdate::Panel(Panel::FirstRun));
    send(proxy, UiUpdate::Step(Step::PrepareFolders, StepStatus::Active));
    send(
        proxy,
        UiUpdate::Phase {
            id: "Menyiapkan folder",
            en: "Preparing folders",
        },
    );

    paths::sync_assets(&install_dir, &data_dir).map_err(|e| Failure::io("menyiapkan folder", e))?;

    if !data_dir.join(".env").exists() {
        let outcome = process::run_to_completion(&exe, &["key:generate"], &data_dir, &[], |_| {})
            .map_err(|e| Failure::io("key:generate", e))?;
        if !outcome.success {
            return Err(Failure::step("key:generate", &outcome.stderr_tail));
        }
    }
    send(proxy, UiUpdate::Step(Step::PrepareFolders, StepStatus::Done));

    let outcome = process::run_to_completion(
        &exe,
        &["app:bootstrap"],
        &data_dir,
        &[("SUBYOURVID_MACHINE_PROGRESS", "1")],
        |line| {
            handle_bootstrap_line(proxy, line);
        },
    )
    .map_err(|e| Failure::io("app:bootstrap", e))?;
    if !outcome.success {
        return Err(Failure::step("app:bootstrap", &outcome.stderr_tail));
    }

    send(proxy, UiUpdate::Step(Step::Migrate, StepStatus::Active));
    send(
        proxy,
        UiUpdate::Phase {
            id: "Migrasi database",
            en: "Running database migration",
        },
    );
    let outcome = process::run_to_completion(&exe, &["migrate", "--force"], &data_dir, &[], |_| {})
        .map_err(|e| Failure::io("migrate", e))?;
    if !outcome.success {
        return Err(Failure::step("migrate", &outcome.stderr_tail));
    }
    send(proxy, UiUpdate::Step(Step::Migrate, StepStatus::Done));

    // Runs before the server/queue worker spawn, while nothing else could possibly be running a
    // job yet: any `Running`/`Queued` state here is leftover from the previous session being
    // killed, not a race with this one. See `console::reclaim_jobs`.
    let outcome = process::run_to_completion(&exe, &["jobs:reclaim"], &data_dir, &[], |_| {})
        .map_err(|e| Failure::io("jobs:reclaim", e))?;
    if !outcome.success {
        return Err(Failure::step("jobs:reclaim", &outcome.stderr_tail));
    }

    spawn_and_wait_ready(proxy, servers, &data_dir, &exe)
}

fn handle_bootstrap_line(proxy: &EventLoopProxy<UserEvent>, line: &str) {
    let mut parts = line.split_whitespace();
    match parts.next() {
        Some("STEP") => {
            let name = parts.next().unwrap_or("");
            let Some(step) = step_for(name) else { return };
            match parts.next() {
                Some("start") => {
                    send(proxy, UiUpdate::Step(step, StepStatus::Active));
                    send(
                        proxy,
                        UiUpdate::Phase {
                            id: phase_id(name),
                            en: phase_en(name),
                        },
                    );
                }
                Some("skip") | Some("done") => send(proxy, UiUpdate::Step(step, StepStatus::Done)),
                _ => {}
            }
        }
        Some("PROGRESS") => {
            parts.next(); // binary name — UiUpdate::Progress doesn't carry it
            let bytes = parts.next().and_then(|v| v.parse().ok()).unwrap_or(0);
            let total = parts.next().and_then(|v| v.parse().ok()).unwrap_or(0);
            send(proxy, UiUpdate::Progress { bytes, total });
        }
        _ => {}
    }
}

fn step_for(binary_name: &str) -> Option<Step> {
    match binary_name {
        "ffmpeg" => Some(Step::Ffmpeg),
        "whisper-cli" => Some(Step::WhisperCli),
        _ => None,
    }
}

fn phase_id(binary_name: &str) -> &'static str {
    match binary_name {
        "ffmpeg" => "Mengunduh ffmpeg",
        "whisper-cli" => "Mengunduh whisper-cli",
        _ => "",
    }
}

fn phase_en(binary_name: &str) -> &'static str {
    match binary_name {
        "ffmpeg" => "Downloading ffmpeg",
        "whisper-cli" => "Downloading whisper-cli",
        _ => "",
    }
}

fn spawn_and_wait_ready(
    proxy: &EventLoopProxy<UserEvent>,
    servers: &Arc<Mutex<Servers>>,
    data_dir: &Path,
    exe: &Path,
) -> Result<(), Failure> {
    let bin_dir = data_dir.join("bin");
    let path_env = format!("{};{}", bin_dir.display(), std::env::var("PATH").unwrap_or_default());
    let env = [("PATH", path_env.as_str())];

    let server = process::spawn_background(exe, &[], data_dir, &env).map_err(|e| Failure::io("server", e))?;
    let queue =
        process::spawn_background(exe, &["queue:work"], data_dir, &env).map_err(|e| Failure::io("queue:work", e))?;
    {
        let mut guard = servers.lock().unwrap();
        guard.server = Some(server);
        guard.queue = Some(queue);
    }

    let url = paths::server_url(data_dir);
    let (host, port) = parse_host_port(&url);
    let servers_for_poll = Arc::clone(servers);
    let reachable = process::wait_for_port(&host, port, Duration::from_secs(60), move || {
        servers_for_poll.lock().unwrap().any_running()
    });

    if !reachable {
        let log = {
            let mut guard = servers.lock().unwrap();
            let log = guard.last_log();
            guard.kill_all();
            log
        };
        return Err(Failure::server_start(&log));
    }

    send(proxy, UiUpdate::Url(url.clone()));
    send(proxy, UiUpdate::Panel(Panel::Ready));
    std::thread::sleep(Duration::from_millis(1200));
    process::open_browser(&url);
    send(proxy, UiUpdate::Panel(Panel::Running));

    Ok(())
}

fn parse_host_port(url: &str) -> (String, u16) {
    let stripped = url.trim_start_matches("https://").trim_start_matches("http://");
    match stripped.rsplit_once(':') {
        Some((host, port)) => (host.to_string(), port.parse().unwrap_or(8000)),
        None => (stripped.to_string(), 8000),
    }
}

fn send(proxy: &EventLoopProxy<UserEvent>, update: UiUpdate) {
    let _ = proxy.send_event(UserEvent::Ui(update));
}

fn send_error(proxy: &EventLoopProxy<UserEvent>, failure: Failure) {
    send(proxy, UiUpdate::Panel(Panel::Error));
    send(
        proxy,
        UiUpdate::Error {
            title_id: failure.title_id,
            title_en: failure.title_en,
            detail_id: failure.detail_id,
            detail_en: failure.detail_en,
            log: failure.log,
        },
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_host_port_splits_a_url() {
        assert_eq!(
            parse_host_port("http://127.0.0.1:8042"),
            ("127.0.0.1".to_string(), 8042)
        );
    }

    #[test]
    fn parse_host_port_defaults_the_port_when_missing() {
        assert_eq!(parse_host_port("http://localhost"), ("localhost".to_string(), 8000));
    }
}
