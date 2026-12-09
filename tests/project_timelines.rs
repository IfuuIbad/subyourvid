use app::models::Project;
use laravel::model::update;
use laravel::storage;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn get_timeline_creates_a_default_single_segment(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 300 }).await?;

    app.get(format!("/api/projects/{}/timeline", project.id))
        .await
        .assert_ok()
        .assert_json(json!({
            "segments": [{ "id": 1, "sourceIn": 0, "sourceOut": 300 }],
            "totalFrames": 300,
        }));
    disk.assert_exists(&format!("projects/{}/timeline.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn put_timeline_saves_and_the_next_get_roundtrips(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 600 }).await?;
    let url = format!("/api/projects/{}/timeline", project.id);
    let payload = json!({
        "segments": [
            { "id": 1, "sourceIn": 0, "sourceOut": 200 },
            { "id": 2, "sourceIn": 400, "sourceOut": 600 },
        ],
    });
    let expected = json!({
        "segments": [
            { "id": 1, "sourceIn": 0, "sourceOut": 200 },
            { "id": 2, "sourceIn": 400, "sourceOut": 600 },
        ],
        "totalFrames": 400,
    });

    app.put(&url)
        .json(payload.clone())
        .await
        .assert_ok()
        .assert_json(expected.clone());

    app.get(&url).await.assert_ok().assert_json(expected);
    disk.assert_exists(&format!("projects/{}/timeline.json", project.id))
        .await;
    Ok(())
}

#[laravel::test]
async fn put_timeline_rejects_overlapping_source_ranges(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 600 }).await?;

    app.put(format!("/api/projects/{}/timeline", project.id))
        .json(json!({
            "segments": [
                { "id": 1, "sourceIn": 0, "sourceOut": 300 },
                { "id": 2, "sourceIn": 200, "sourceOut": 500 },
            ],
        }))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn put_timeline_rejects_bounds_beyond_the_project_duration(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 600 }).await?;

    app.put(format!("/api/projects/{}/timeline", project.id))
        .json(json!({
            "segments": [{ "id": 1, "sourceIn": 0, "sourceOut": 700 }],
        }))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn put_timeline_rejects_duplicate_ids(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 600 }).await?;

    app.put(format!("/api/projects/{}/timeline", project.id))
        .json(json!({
            "segments": [
                { "id": 1, "sourceIn": 200, "sourceOut": 300 },
                { "id": 1, "sourceIn": 0, "sourceOut": 100 },
            ],
        }))
        .await
        .assert_status(422);
    Ok(())
}

#[laravel::test]
async fn put_timeline_rejects_invalid_and_empty_segment_lists(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("app")?;
    let mut project = Project::factory().create().await?;
    update!(project { duration_frames: 600 }).await?;
    let url = format!("/api/projects/{}/timeline", project.id);

    app.put(&url)
        .json(json!({ "segments": [{ "id": 1, "sourceIn": 100, "sourceOut": 100 }] }))
        .await
        .assert_status(422);

    app.put(&url).json(json!({ "segments": [] })).await.assert_status(422);
    Ok(())
}
