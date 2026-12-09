use std::process::Command;

use app::models::Project;
use laravel::http::client::Attachment;
use laravel::testing::prelude::*;

#[laravel::test]
async fn uploading_a_video_creates_a_project_with_probe_fields(app: Application) -> laravel::Result<()> {
    let bytes = fixture_mp4(
        "syv_fixture_ntsc.mp4",
        "testsrc=duration=1:size=320x240:rate=30000/1001",
    );

    app.post("/api/projects")
        .form([("name", "My Clip")])
        .attach("video", Attachment::from_data(bytes, "clip.mp4"))
        .await
        .assert_status(201)
        .assert_json(json!({
            "name": "My Clip",
            "fps": { "numerator": 30000, "denominator": 1001 },
            "width": 320,
            "height": 240,
            "durationFrames": 30,
        }));

    let projects = Project::query().get().await?;
    let project = projects.first().unwrap();
    assert_eq!(
        project.video_path,
        format!("storage/app/videos/{}/source.mp4", project.id)
    );
    assert!(std::path::Path::new(&project.video_path).exists());
    assert_eq!(project.duration_frames, 30);
    Ok(())
}

#[laravel::test]
async fn uploading_a_non_video_is_rejected_with_422(app: Application) -> laravel::Result<()> {
    app.post("/api/projects")
        .attach("video", Attachment::from_data(b"not a video".to_vec(), "notes.txt"))
        .await
        .assert_status(422);
    Ok(())
}

/// Tiny real mp4 generated with ffmpeg so probing runs against actual video bytes.
fn fixture_mp4(name: &str, lavfi: &str) -> Vec<u8> {
    let path = std::env::temp_dir().join(name);
    let output = Command::new("ffmpeg")
        .args(["-y", "-f", "lavfi", "-i", lavfi, "-pix_fmt", "yuv420p"])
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
