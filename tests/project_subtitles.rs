use app::models::Project;
use app::support::subtitle::document::SubtitleDocument;
use laravel::storage;
use laravel::testing::prelude::*;
use serde_json::json;

fn fps() -> serde_json::Value {
    json!({ "numerator": 30, "denominator": 1 })
}

#[laravel::test]
async fn get_subtitle_creates_an_empty_document(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let project = Project::factory().create().await?;

    app.get(format!("/api/projects/{}/subtitle", project.id))
        .await
        .assert_ok()
        .assert_header("documentVersion", "1")
        .assert_json(json!({
            "version": 1,
            "fps": { "numerator": project.fps_num, "denominator": project.fps_den },
            "cues": [],
        }));
    disk.assert_exists(&format!("projects/{}/subtitle.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn put_valid_document_roundtrips_through_get(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/subtitle", project.id);
    let document = json!({
        "version": 1,
        "fps": fps(),
        "cues": [
            { "id": 1, "startFrame": 0, "endFrame": 30, "text": "hello" },
            { "id": 2, "startFrame": 30, "endFrame": 90, "text": "world" },
        ],
    });

    app.put(&url)
        .json(document.clone())
        .await
        .assert_ok()
        .assert_header("documentVersion", "1");

    let stored = app.get(&url).await.assert_ok().json();
    assert_eq!(stored, document);
    Ok(())
}

#[laravel::test]
async fn put_styled_document_roundtrips_cue_and_base_styles(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/subtitle", project.id);
    let document = json!({
        "version": 1,
        "fps": fps(),
        "baseStyle": {
            "fontFamily": "Impact",
            "fontSize": 54,
            "bold": true,
            "italic": false,
            "primaryColor": { "red": 255, "green": 210, "blue": 0, "alpha": 255 },
            "outlineColor": { "red": 0, "green": 0, "blue": 0, "alpha": 255 },
            "backColor": { "red": 0, "green": 0, "blue": 0, "alpha": 150 },
            "outlineWidth": 3.0,
            "alignment": "TopCenter",
            "marginV": 80,
            "effects": [{ "type": "glow", "strength": 1.5 }],
            "inTransition": { "kind": "none", "durationFrames": 5 },
            "outTransition": { "kind": "none", "durationFrames": 5 },
        },
        "cues": [
            {
                "id": 1, "startFrame": 0, "endFrame": 30, "text": "styled",
                "style": {
                    "fontSize": 64,
                    "primaryColor": { "red": 255, "green": 0, "blue": 0, "alpha": 255 },
                    "effects": [
                        { "type": "fadeIn", "ms": 200 },
                        { "type": "fadeOut", "ms": 350 },
                    ],
                },
            },
        ],
    });

    app.put(&url).json(document.clone()).await.assert_ok();

    // baseStyle's scale/rotation/opacity are always-present (non-Option) fields on
    // TextStyle, so the roundtrip adds their defaults even though the PUT omitted them.
    let mut expected = document.clone();
    expected["baseStyle"]["scale"] = json!(1.0);
    expected["baseStyle"]["rotation"] = json!(0.0);
    expected["baseStyle"]["opacity"] = json!(1.0);

    let stored = app.get(&url).await.assert_ok().json();
    assert_eq!(stored, expected);
    Ok(())
}

#[laravel::test]
async fn put_subtitle_rejects_end_before_start(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;

    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": fps(),
            "cues": [{ "id": 1, "startFrame": 90, "endFrame": 60, "text": "backwards" }],
        }))
        .await
        .assert_status(422)
        .assert_json_path(
            "errors.document.0",
            "invalid cue timing: start 90 must be >= 0 and < end 60",
        );
    Ok(())
}

#[laravel::test]
async fn put_subtitle_rejects_unsorted_cues(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;

    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": fps(),
            "cues": [
                { "id": 2, "startFrame": 30, "endFrame": 60, "text": "later" },
                { "id": 1, "startFrame": 0, "endFrame": 30, "text": "earlier" },
            ],
        }))
        .await
        .assert_status(422)
        .assert_json_path("errors.document.0", "cues not sorted by (startFrame, id) at index 0");
    Ok(())
}

#[laravel::test]
async fn put_subtitle_rejects_zero_rate_fps(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let project = Project::factory().create().await?;

    app.put(format!("/api/projects/{}/subtitle", project.id))
        .json(json!({
            "version": 1,
            "fps": { "numerator": 30, "denominator": 0 },
            "cues": [],
        }))
        .await
        .assert_status(422)
        .assert_json_path("errors.document.0", "invalid fps: 30/0 must both be non-zero");
    Ok(())
}

#[laravel::test]
async fn second_put_overwrites_the_document_cleanly(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let project = Project::factory().create().await?;
    let url = format!("/api/projects/{}/subtitle", project.id);
    let first = json!({
        "version": 1,
        "fps": fps(),
        "cues": [{ "id": 1, "startFrame": 0, "endFrame": 30, "text": "first" }],
    });
    let second = json!({
        "version": 1,
        "fps": fps(),
        "cues": [{ "id": 7, "startFrame": 60, "endFrame": 120, "text": "second" }],
    });

    app.put(&url).json(first).await.assert_ok();
    app.put(&url).json(second.clone()).await.assert_ok();

    let stored = app.get(&url).await.assert_ok().json();
    assert_eq!(stored, second);

    let path = format!("projects/{}/subtitle.json", project.id);
    let on_disk: SubtitleDocument = storage::disk("app")?.json(&path).await?;
    assert_eq!(serde_json::to_value(&on_disk)?, second);
    disk.assert_missing(&format!("{path}.tmp")).await;
    Ok(())
}
