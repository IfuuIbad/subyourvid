//! Hidden-process helpers: every `subyourvid.exe` invocation runs with
//! `CREATE_NO_WINDOW` so no console window ever flashes up behind the GUI.

use std::collections::VecDeque;
use std::io::{BufRead, BufReader, Write};
use std::net::TcpStream;
use std::os::windows::process::CommandExt;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

const CREATE_NO_WINDOW: u32 = 0x08000000;
const LOG_TAIL_LINES: usize = 40;

fn hidden_command(exe: &Path) -> Command {
    let mut command = Command::new(exe);
    command.creation_flags(CREATE_NO_WINDOW);
    command
}

pub struct RunOutcome {
    pub success: bool,
    pub stderr_tail: String,
}

/// Runs a short-lived `subyourvid.exe` subcommand (`key:generate`, `app:bootstrap`,
/// `migrate --force`) to completion, forwarding each stdout line to `on_stdout_line` and
/// keeping the tail of stderr for the error panel if it fails.
pub fn run_to_completion(
    exe: &Path,
    args: &[&str],
    cwd: &Path,
    env: &[(&str, &str)],
    mut on_stdout_line: impl FnMut(&str),
) -> std::io::Result<RunOutcome> {
    let mut child = hidden_command(exe)
        .args(args)
        .current_dir(cwd)
        .envs(env.iter().copied())
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()?;

    let stderr = child.stderr.take().expect("stderr piped");
    let stderr_tail = std::thread::spawn(move || tail_lines(stderr));

    let stdout = child.stdout.take().expect("stdout piped");
    for line in BufReader::new(stdout).lines().map_while(Result::ok) {
        on_stdout_line(&line);
    }

    let status = child.wait()?;
    let stderr_tail = stderr_tail.join().unwrap_or_default();
    Ok(RunOutcome {
        success: status.success(),
        stderr_tail,
    })
}

/// A hidden, long-running `subyourvid.exe` process (the server or the queue worker),
/// with its stderr continuously tailed so a later crash still has a log to show.
pub struct ManagedProcess {
    child: Child,
    log: Arc<Mutex<VecDeque<String>>>,
}

pub fn spawn_background(
    exe: &Path,
    args: &[&str],
    cwd: &Path,
    env: &[(&str, &str)],
) -> std::io::Result<ManagedProcess> {
    let mut child = hidden_command(exe)
        .args(args)
        .current_dir(cwd)
        .envs(env.iter().copied())
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .spawn()?;

    let stderr = child.stderr.take().expect("stderr piped");
    let log = Arc::new(Mutex::new(VecDeque::with_capacity(LOG_TAIL_LINES)));
    let log_writer = log.clone();
    std::thread::spawn(move || {
        for line in BufReader::new(stderr).lines().map_while(Result::ok) {
            push_capped(&mut log_writer.lock().unwrap(), line);
        }
    });

    Ok(ManagedProcess { child, log })
}

impl ManagedProcess {
    pub fn log_tail(&self) -> String {
        self.log.lock().unwrap().iter().cloned().collect::<Vec<_>>().join("\n")
    }

    pub fn has_exited(&mut self) -> bool {
        matches!(self.child.try_wait(), Ok(Some(_)))
    }

    pub fn kill(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

fn tail_lines(reader: impl std::io::Read) -> String {
    let mut lines: VecDeque<String> = VecDeque::with_capacity(LOG_TAIL_LINES);
    for line in BufReader::new(reader).lines().map_while(Result::ok) {
        push_capped(&mut lines, line);
    }
    lines.into_iter().collect::<Vec<_>>().join("\n")
}

fn push_capped(lines: &mut VecDeque<String>, line: String) {
    if lines.len() == LOG_TAIL_LINES {
        lines.pop_front();
    }
    lines.push_back(line);
}

/// Polls `host:port` until it accepts a connection, bailing out early if `still_running`
/// reports the process we're waiting on has already died.
pub fn wait_for_port(host: &str, port: u16, timeout: Duration, mut still_running: impl FnMut() -> bool) -> bool {
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        if TcpStream::connect((host, port)).is_ok() {
            return true;
        }
        if !still_running() {
            return false;
        }
        std::thread::sleep(Duration::from_millis(200));
    }
    false
}

pub fn open_browser(url: &str) {
    let _ = hidden_command(Path::new("cmd")).args(["/C", "start", "", url]).spawn();
}

pub fn copy_to_clipboard(text: &str) {
    let Ok(mut child) = hidden_command(Path::new("clip")).stdin(Stdio::piped()).spawn() else {
        return;
    };
    if let Some(stdin) = child.stdin.as_mut() {
        let _ = stdin.write_all(text.as_bytes());
    }
    let _ = child.wait();
}
