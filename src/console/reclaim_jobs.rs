use laravel::console::{Console, command};

use crate::support::job_lifecycle::reclaim_stale_jobs;

/// Thin CLI wrapper; see `support::job_lifecycle` for the reclaim logic itself and why it's
/// safe to run unconditionally at this point in the launcher's startup sequence.
#[command("jobs:reclaim")]
pub async fn reclaim(console: &mut Console) -> laravel::Result<()> {
    let summary = reclaim_stale_jobs().await?;
    if summary.total() > 0 {
        console.info(format!(
            "jobs:reclaim: cancelled {} job(s) still marked running from the app's last session.",
            summary.total()
        ));
    }
    Ok(())
}
