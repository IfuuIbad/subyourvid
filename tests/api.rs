use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;
use serde_json::json;

#[laravel::test]
async fn users_are_listed(app: Application) -> laravel::Result<()> {
    app.travel_to("2026-11-03T09:00:00Z".parse::<Timestamp>().unwrap());
    let user = create!(User {
        name: "Taylor Otwell",
        email: "taylor@laravel.com",
        password: "password",
    })
    .await?;

    app.get("/api/users").await.assert_ok().assert_json(json!([{
        "id": user.id,
        "name": "Taylor Otwell",
        "email": "taylor@laravel.com",
        "email_verified_at": null,
        "created_at": "2026-11-03T09:00:00Z",
        "updated_at": "2026-11-03T09:00:00Z",
    }]));

    Ok(())
}
