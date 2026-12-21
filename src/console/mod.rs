mod bootstrap;
#[cfg(feature = "diarization")]
mod diarize;
mod inspire;
mod model_download;
mod reclaim_jobs;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    // Keeps `failed_jobs` from growing unbounded; a row older than 30 days
    // has already been seen and acted on (or ignored) by a human.
    schedule.command("queue:flush --hours=720").daily();
}
