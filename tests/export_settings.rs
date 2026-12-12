use laravel::storage;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn the_configured_export_folder_persists_and_is_shown_by_default(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let folder = std::env::temp_dir().join(format!("syv_export_settings_{}", unique_id()));

    // No setting yet: the default `<user>/Videos/SubYourVid` is in effect.
    let shown = app.get("/api/export-settings").await.assert_ok().json();
    assert_eq!(shown["isDefault"], true);
    assert_eq!(shown["path"], shown["defaultPath"]);

    app.put("/api/export-settings")
        .json(json!({ "path": folder.to_string_lossy() }))
        .await
        .assert_ok()
        .assert_json(json!({ "path": folder.to_string_lossy(), "isDefault": false }));

    // The choice survives a fresh request.
    app.get("/api/export-settings")
        .await
        .assert_ok()
        .assert_json(json!({ "path": folder.to_string_lossy(), "isDefault": false }));
    Ok(())
}

#[laravel::test]
async fn an_invalid_folder_is_rejected_and_the_old_choice_is_kept(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let folder = std::env::temp_dir().join(format!("syv_export_settings_{}", unique_id()));
    app.put("/api/export-settings")
        .json(json!({ "path": folder.to_string_lossy() }))
        .await
        .assert_ok();

    // Relative paths are rejected.
    app.put("/api/export-settings")
        .json(json!({ "path": "relative/folder" }))
        .await
        .assert_status(422);

    // A path blocked by a file in the way (can't be created as a directory) is rejected too.
    let blocked_file = std::env::temp_dir().join(format!("syv_export_settings_blocked_{}", unique_id()));
    std::fs::write(&blocked_file, b"not a directory").unwrap();
    let blocked_dir = blocked_file.join("exports");
    app.put("/api/export-settings")
        .json(json!({ "path": blocked_dir.to_string_lossy() }))
        .await
        .assert_status(422);

    // Neither rejected attempt replaced the working choice.
    app.get("/api/export-settings")
        .await
        .assert_ok()
        .assert_json(json!({ "path": folder.to_string_lossy(), "isDefault": false }));
    Ok(())
}

#[laravel::test]
async fn a_blank_path_resets_to_the_default(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let folder = std::env::temp_dir().join(format!("syv_export_settings_{}", unique_id()));
    app.put("/api/export-settings")
        .json(json!({ "path": folder.to_string_lossy() }))
        .await
        .assert_ok();

    app.put("/api/export-settings")
        .json(json!({ "path": "" }))
        .await
        .assert_ok()
        .assert_json(json!({ "isDefault": true }));
    Ok(())
}

fn unique_id() -> u64 {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);
    let millis = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_millis() as u64;
    millis * 1000 + COUNTER.fetch_add(1, Ordering::Relaxed)
}
