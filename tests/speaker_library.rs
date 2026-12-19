use std::process::Command;

use laravel::http::client::Attachment;
use laravel::storage;
use laravel::testing::prelude::*;
use tokio::sync::Mutex;

// speaker-library.json is a single shared index file (not keyed by a per-test id like a
// project), so every test needs its own `storage::fake("app")` disk or they'd all read and
// write the same list. Avatar files still land under the real storage/testing/app (see
// src/config/services.rs's Storage section) since that part of the handler uses raw
// std::fs, not the disk abstraction `fake` swaps -- serialize with the guard so two tests
// never assign the same next speaker id to two different physical avatar files at once.
static STORAGE_GUARD: Mutex<()> = Mutex::const_new(());

#[laravel::test]
async fn the_library_starts_empty(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    app.get("/api/speaker-library")
        .await
        .assert_ok()
        .assert_json(json!({ "speakers": [] }));
    Ok(())
}

#[laravel::test]
async fn storing_a_speaker_adds_it_to_the_library(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let body = app
        .post("/api/speaker-library")
        .json(json!({ "name": "Host", "color": "#60a5fa" }))
        .await
        .assert_status(201)
        .json();
    assert_eq!(body["name"], json!("Host"));
    assert_eq!(body["color"], json!("#60a5fa"));
    assert_eq!(body["hasAvatar"], json!(false));

    app.get("/api/speaker-library").await.assert_ok().assert_see("Host");
    Ok(())
}

#[laravel::test]
async fn a_missing_name_is_rejected_with_422(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    app.post("/api/speaker-library")
        .json(json!({ "color": "#60a5fa" }))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn listing_returns_newest_first(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    app.post("/api/speaker-library")
        .json(json!({ "name": "First", "color": "#60a5fa" }))
        .await
        .assert_status(201);
    app.post("/api/speaker-library")
        .json(json!({ "name": "Second", "color": "#f472b6" }))
        .await
        .assert_status(201);

    let body = app.get("/api/speaker-library").await.assert_ok().json();
    let names: Vec<&str> = body["speakers"]
        .as_array()
        .unwrap()
        .iter()
        .map(|speaker| speaker["name"].as_str().unwrap())
        .collect();
    assert_eq!(names, vec!["Second", "First"]);
    Ok(())
}

#[laravel::test]
async fn deleting_a_speaker_removes_it(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let created = app
        .post("/api/speaker-library")
        .json(json!({ "name": "Gone Soon", "color": "#60a5fa" }))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    app.delete(format!("/api/speaker-library/{id}"))
        .await
        .assert_status(204);

    let body = app.get("/api/speaker-library").await.assert_ok().json();
    assert!(body["speakers"].as_array().unwrap().is_empty());
    Ok(())
}

#[laravel::test]
async fn renaming_a_speaker_persists_the_new_name_and_color(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let created = app
        .post("/api/speaker-library")
        .json(json!({ "name": "Old Name", "color": "#60a5fa" }))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    let body = app
        .put(format!("/api/speaker-library/{id}"))
        .json(json!({ "name": "New Name", "color": "#f472b6" }))
        .await
        .assert_ok()
        .json();
    assert_eq!(body["name"], json!("New Name"));
    assert_eq!(body["color"], json!("#f472b6"));

    let list = app.get("/api/speaker-library").await.assert_ok().json();
    let names: Vec<&str> = list["speakers"]
        .as_array()
        .unwrap()
        .iter()
        .map(|speaker| speaker["name"].as_str().unwrap())
        .collect();
    assert_eq!(names, vec!["New Name"]);
    Ok(())
}

#[laravel::test]
async fn renaming_an_unknown_speaker_404s(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    app.put("/api/speaker-library/999999")
        .json(json!({ "name": "New Name", "color": "#60a5fa" }))
        .await
        .assert_status(404);
    Ok(())
}

#[laravel::test]
async fn renaming_with_a_missing_name_is_rejected_with_422(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let created = app
        .post("/api/speaker-library")
        .json(json!({ "name": "Stays Put", "color": "#60a5fa" }))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();

    app.put(format!("/api/speaker-library/{id}"))
        .json(json!({ "color": "#60a5fa" }))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn deleting_an_unknown_speaker_404s(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    app.delete("/api/speaker-library/999999").await.assert_status(404);
    Ok(())
}

#[laravel::test]
async fn uploading_and_serving_a_library_avatar_round_trips(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let created = app
        .post("/api/speaker-library")
        .json(json!({ "name": "Avatar Owner", "color": "#60a5fa" }))
        .await
        .assert_status(201)
        .json();
    let id = created["id"].as_u64().unwrap();
    let bytes = fixture_png("syv_fixture_speaker_library_avatar.png");

    let upload_body = app
        .post(format!("/api/speaker-library/{id}/avatar"))
        .attach("avatar", Attachment::from_data(bytes, "avatar.png"))
        .await
        .assert_ok()
        .json();
    assert!(upload_body["avatarPath"].as_str().unwrap().contains(&id.to_string()));

    let list = app.get("/api/speaker-library").await.assert_ok().json();
    let entry = list["speakers"]
        .as_array()
        .unwrap()
        .iter()
        .find(|speaker| speaker["id"].as_u64() == Some(id))
        .unwrap();
    assert_eq!(entry["hasAvatar"], json!(true));

    app.get(format!("/api/speaker-library/{id}/avatar"))
        .await
        .assert_ok()
        .assert_header("content-type", "image/png");
    Ok(())
}

#[laravel::test]
async fn uploading_an_avatar_for_an_unknown_speaker_404s(app: Application) -> laravel::Result<()> {
    let _guard = STORAGE_GUARD.lock().await;
    let _disk = storage::fake("app")?;
    let bytes = fixture_png("syv_fixture_speaker_library_avatar_404.png");
    app.post("/api/speaker-library/999999/avatar")
        .attach("avatar", Attachment::from_data(bytes, "avatar.png"))
        .await
        .assert_status(404);
    Ok(())
}

/// Tiny real image generated with ffmpeg so the `mimes` content-sniff sees real bytes.
fn fixture_png(name: &str) -> Vec<u8> {
    let path = std::env::temp_dir().join(name);
    let output = Command::new("ffmpeg")
        .args(["-y", "-f", "lavfi", "-i", "color=red:size=4x4", "-frames:v", "1"])
        .arg(&path)
        .output()
        .expect("ffmpeg must be installed to generate the test fixture");
    assert!(
        output.status.success(),
        "ffmpeg failed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    std::fs::read(&path).unwrap()
}
