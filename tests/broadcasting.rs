use laravel::Application;
use laravel::testing::MakesHttpRequests;
use serde_json::json;

#[laravel::test]
async fn channel_subscriptions_are_denied_until_routes_are_registered(app: Application) {
    for channel in ["private-orders.42", "presence-rooms.9"] {
        app.post("/broadcasting/auth")
            .json(json!({"socket_id": "123.456", "channel_name": channel}))
            .await
            .assert_forbidden();
    }
}
