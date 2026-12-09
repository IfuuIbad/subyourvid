use app::models::Project;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn export_serves_the_document_as_a_download_per_format(app: Application) -> laravel::Result<()> {
    let project = ntsc_project().await?;
    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": { "numerator": 30000, "denominator": 1001 },
            "cues": [
                { "id": 1, "startFrame": 0, "endFrame": 30, "text": "Halo, dunia!\nApa kabar?" },
                { "id": 2, "startFrame": 30, "endFrame": 90, "text": "Sampai jumpa 🚀" },
            ],
        }))
        .await
        .assert_ok();

    app.get(format!("/api/projects/{}/export?format=srt", project.id))
        .await
        .assert_ok()
        .assert_download("subtitle.srt")
        .assert_see("00:00:00,000 --> 00:00:01,001")
        .assert_see("Halo, dunia!")
        .assert_see("Apa kabar?");

    app.get(format!("/api/projects/{}/export?format=vtt", project.id))
        .await
        .assert_ok()
        .assert_download("subtitle.vtt")
        .assert_see("WEBVTT")
        .assert_see("00:00:00.000 --> 00:00:01.001")
        .assert_see("Sampai jumpa 🚀");

    app.get(format!("/api/projects/{}/export?format=ass", project.id))
        .await
        .assert_ok()
        .assert_download("subtitle.ass")
        .assert_see("[Script Info]")
        .assert_see("Halo, dunia!");
    Ok(())
}

#[laravel::test]
async fn export_rejects_a_missing_or_unknown_format(app: Application) -> laravel::Result<()> {
    let project = ntsc_project().await?;
    let url = format!("/api/projects/{}/export", project.id);

    app.get(&url).await.assert_bad_request();
    app.get(format!("{url}?format=exe")).await.assert_bad_request();
    Ok(())
}

async fn ntsc_project() -> laravel::Result<Project> {
    create!(Project {
        name: "Export Files",
        video_path: "storage/app/videos/export-files.mp4",
        fps_num: 30000,
        fps_den: 1001,
        width: 1920,
        height: 1080,
        duration_frames: 30000,
    })
    .await
}
