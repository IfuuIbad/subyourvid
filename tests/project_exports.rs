use app::models::Project;
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;

#[laravel::test]
async fn export_serves_the_document_as_a_download_per_format(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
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
async fn ass_export_emits_cue_style_overrides_and_effect_tags(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = ntsc_project().await?;
    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": { "numerator": 30000, "denominator": 1001 },
            "baseStyle": {
                "fontFamily": "Impact",
                "fontSize": 48,
                "bold": false,
                "italic": false,
                "primaryColor": { "red": 255, "green": 255, "blue": 255, "alpha": 255 },
                "outlineColor": { "red": 0, "green": 0, "blue": 0, "alpha": 255 },
                "backColor": { "red": 0, "green": 0, "blue": 0, "alpha": 150 },
                "outlineWidth": 2.0,
                "alignment": "BottomCenter",
                "marginV": 60,
                "effects": [{ "type": "fadeOut", "ms": 350 }],
            },
            "cues": [
                {
                    "id": 1, "startFrame": 0, "endFrame": 30, "text": "styled",
                    "style": {
                        "fontSize": 64,
                        "primaryColor": { "red": 255, "green": 0, "blue": 0, "alpha": 255 },
                        "effects": [
                            { "type": "fadeIn", "ms": 200 },
                            { "type": "glow", "strength": 1.5 },
                        ],
                    },
                },
                { "id": 2, "startFrame": 30, "endFrame": 90, "text": "plain" },
            ],
        }))
        .await
        .assert_ok();

    app.get(format!("/api/projects/{}/export?format=ass", project.id))
        .await
        .assert_ok()
        .assert_download("subtitle.ass")
        // Cue 1's resolved override: inherited Impact base + 64pt red.
        .assert_see("Style: S0,Impact,64,&H000000FF")
        .assert_see("{\\fad(200,0)\\blur1.5}styled")
        // Cue 2 falls back to the persisted base style incl. its fade-out.
        .assert_see("Style: S1,Impact,48,")
        .assert_see("{\\fad(0,350)}plain");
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
