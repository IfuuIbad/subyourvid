use std::process::Command;

use app::models::Project;
use laravel::http::client::Attachment;
use laravel::testing::prelude::*;

// Test project ids restart at 1 every run (each test's DB transaction rolls back), but the
// avatar files they create live on the real filesystem under that id, not a per-test fake disk.
// Parallel tests can land on the same project id, so each test below uses its own speaker id
// (never 1, reserved as a sentinel the others never touch) to keep its files from colliding with
// a sibling test's writes under the same project-id directory.

#[laravel::test]
async fn uploading_an_avatar_makes_it_servable(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;
    let png = fixture_png("syv_fixture_avatar.png");

    let body = app
        .post(format!("/api/projects/{}/speakers/11/avatar", project.id))
        .attach("avatar", Attachment::from_data(png, "budi.png"))
        .await
        .assert_status(200)
        .json();
    assert_eq!(
        body["avatarPath"],
        json!(format!("storage/app/projects/{}/avatars/11.png", project.id))
    );

    app.get(format!("/api/projects/{}/speakers/11/avatar", project.id))
        .await
        .assert_ok()
        .assert_header("content-type", "image/png");
    Ok(())
}

#[laravel::test]
async fn uploading_a_non_image_is_rejected_with_422(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;

    app.post(format!("/api/projects/{}/speakers/12/avatar", project.id))
        .attach("avatar", Attachment::from_data(b"not an image".to_vec(), "notes.txt"))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn a_second_upload_replaces_the_first_even_with_a_different_extension(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;
    let png = fixture_png("syv_fixture_avatar_replace.png");
    let url = format!("/api/projects/{}/speakers/13/avatar", project.id);

    app.post(&url)
        .attach("avatar", Attachment::from_data(png, "budi.png"))
        .await
        .assert_status(200);
    let webp = fixture_webp("syv_fixture_avatar_replace.webp");
    let body = app
        .post(&url)
        .attach("avatar", Attachment::from_data(webp, "budi.webp"))
        .await
        .assert_status(200)
        .json();
    assert_eq!(
        body["avatarPath"],
        json!(format!("storage/app/projects/{}/avatars/13.webp", project.id))
    );

    app.get(&url)
        .await
        .assert_ok()
        .assert_header("content-type", "image/webp");
    let old_png = format!("storage/app/projects/{}/avatars/13.png", project.id);
    assert!(!std::path::Path::new(&old_png).exists(), "the stale png must be gone");
    Ok(())
}

#[laravel::test]
async fn destroying_an_avatar_removes_the_file(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;
    let png = fixture_png("syv_fixture_avatar_destroy.png");
    let url = format!("/api/projects/{}/speakers/14/avatar", project.id);
    app.post(&url)
        .attach("avatar", Attachment::from_data(png, "budi.png"))
        .await
        .assert_status(200);

    app.delete(&url).await.assert_ok();

    app.get(&url).await.assert_status(404);
    Ok(())
}

#[laravel::test]
async fn showing_an_avatar_that_was_never_uploaded_404s(app: Application) -> laravel::Result<()> {
    let project = Project::factory().create().await?;

    app.get(format!("/api/projects/{}/speakers/15/avatar", project.id))
        .await
        .assert_status(404);
    Ok(())
}

fn fixture_png(name: &str) -> Vec<u8> {
    fixture_image(name, "color=red:size=4x4")
}

fn fixture_webp(name: &str) -> Vec<u8> {
    fixture_image(name, "color=blue:size=4x4")
}

/// Tiny real image generated with ffmpeg so the `mimes` content-sniff sees real bytes.
fn fixture_image(name: &str, lavfi: &str) -> Vec<u8> {
    let path = std::env::temp_dir().join(name);
    let output = Command::new("ffmpeg")
        .args(["-y", "-f", "lavfi", "-i", lavfi, "-frames:v", "1"])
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
