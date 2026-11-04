use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn users_are_listed(app: Application) -> laravel::Result<()> {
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
    }]));

    Ok(())
}
