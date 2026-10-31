use laravel::db;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn users_are_listed(app: Application) {
    let id = db::query!(
        "INSERT INTO users (name, email, password) VALUES ('Taylor Otwell', 'taylor@laravel.com', 'secret') RETURNING id"
    )
    .insert_returning_id()
    .await
    .unwrap();

    app.get("/api/users").await.assert_ok().assert_json(json!([
        { "id": id, "name": "Taylor Otwell", "email": "taylor@laravel.com" },
    ]));
}

#[laravel::test]
async fn each_test_starts_with_an_empty_database(app: Application) {
    app.get("/api/users").await.assert_ok().assert_json(json!([]));
}
