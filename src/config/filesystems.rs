use laravel::config::filesystems::{Filesystems, LocalDisk};
use laravel::config::{self, Env};

#[config::section]
fn filesystems(env: &Env) -> Filesystems {
    let mut filesystems = Filesystems::from_env(env);

    // Overridden to storage/testing/app under test (src/testing.rs): project ids
    // restart at 1 inside every isolated test transaction, so storage/app can't be
    // shared with the dev server's real data -- see config::services::Storage.
    let app_root = env
        .get::<String>("APP_STORAGE_PATH")
        .unwrap_or_else(|| "storage/app".to_string());
    filesystems.add_disk("app", LocalDisk::new(app_root));

    filesystems
}
