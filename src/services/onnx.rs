//! The single ONNX Runtime environment this process is allowed to have.
//!
//! ONNX Runtime permits exactly one [`Environment`] per process, and `ort`
//! 2.0.0-rc.15 enforces it in `EnvironmentBuilder::build`: a second
//! `ort::init().build()` fails with `only one environment is allowed per
//! process` — and keeps failing even after the first handle is dropped,
//! because the guard is a process-wide `OnceLock`.
//!
//! That made the auto-speaker feature un-rerunnable: the queue worker is
//! long-lived, so the first diarization run built the environment and every
//! later run (a rerun, a second project, a retry after a failed attempt) died
//! on the environment instead of doing any work.
//!
//! Every onnx consumer in this crate therefore goes through [`environment`]
//! — the CAM++ diarization embedder today, an in-process VAD or any future
//! model next — and derives its sessions from the one handle built here.
//! (The transcribe pipeline's silero VAD is *not* an onnx user: it runs
//! inside the `whisper-cli` subprocess, see `services::whisper`.)

use std::sync::{Mutex, OnceLock, PoisonError};

use ort::environment::Environment;

/// Built on first use and never dropped: sessions derived from it stay valid
/// for the life of the process.
static ENVIRONMENT: OnceLock<Environment> = OnceLock::new();

/// Serializes the build so two threads racing [`environment`] cannot both
/// call `ort::init().build()` — the loser would get the one-environment error
/// this module exists to prevent.
static BUILDING: Mutex<()> = Mutex::new(());

/// The process-wide ONNX Runtime environment, created on first use.
///
/// Callers keep the handle (it is cheap: an `Arc` clone) only long enough to
/// build a session; the environment itself lives in the static above.
pub fn environment() -> ort::Result<Environment> {
    if let Some(environment) = ENVIRONMENT.get() {
        return Ok(environment.clone());
    }
    let _building = BUILDING.lock().unwrap_or_else(PoisonError::into_inner);
    if let Some(environment) = ENVIRONMENT.get() {
        return Ok(environment.clone());
    }
    let environment = ort::init().build()?;
    environment.set_log_level(ort::logging::LogLevel::Warning);
    Ok(ENVIRONMENT.get_or_init(|| environment).clone())
}
