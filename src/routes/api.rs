use laravel::db::{self, FromRow};
use laravel::prelude::*;
use serde::Serialize;

pub fn routes(route: &mut Router) {
    route.get("/users", users);
}

#[derive(FromRow, Serialize)]
struct User {
    id: i64,
    name: String,
    email: String,
}

async fn users() -> laravel::Result<Json<Vec<User>>> {
    let users = db::query!("SELECT id, name, email FROM users ORDER BY id")
        .select_as()
        .await?;
    Ok(Json(users))
}
