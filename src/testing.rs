use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// Create a fresh application for tests, reading `.env.testing` or `.env` with the overrides below.
pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("APP_ENV", "testing"),
            ("APP_DEBUG", "true"),
            // Project ids restart at 1 inside every isolated test transaction, so
            // storage/app must not be shared with the dev server's real data --
            // see src/support/storage.rs.
            ("APP_STORAGE_PATH", "storage/testing/app"),
            ("BCRYPT_ROUNDS", "4"),
            ("BROADCAST_CONNECTION", "discard"),
            ("CACHE_STORE", "memory"),
            ("FEATURE_STORE", "memory"),
            ("INERTIA_SSR", "false"),
            ("MAIL_MAILER", "log"),
            ("OTEL_SDK_DISABLED", "true"),
            ("QUEUE_CONNECTION", "sync"),
            ("SEARCH_ENGINE", "database"),
            ("SESSION_DRIVER", "memory"),
            ("SMS_SENDER", "log"),
            ("WORKFLOW_STORE", "memory"),
        ])
        // sqlx-sqlite 0.9.1's `build_url` panics on absolutized Windows paths (`sqlite://F:\...`
        // parses the drive colon as a port), so pin the test DB to a forward-slash URL — the only
        // shape that survives on both Windows and POSIX regardless of the local `.env`.
        .with_env("DATABASE_URL", database_url())
        .refresh_database()
}

/// `sqlite://<manifest dir>/storage/app/database.sqlite` with forward slashes throughout.
fn database_url() -> String {
    format!(
        "sqlite://{}/storage/app/database.sqlite?mode=rwc",
        env!("CARGO_MANIFEST_DIR").replace('\\', "/")
    )
}
