use laravel::testing::prelude::*;

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/version")
        .await
        .assert_ok()
        .assert_json(json!({ "laravel": laravel::VERSION }));
}

/// The API has no legitimate cross-origin caller (the SPA is same-origin), so a browser page on
/// another origin must not be able to read `/api/*` responses — otherwise any site the user
/// visits while the server runs locally could read their projects or trigger exports/downloads.
#[laravel::test]
async fn cors_rejects_an_untrusted_origin_on_the_api(app: Application) {
    app.get("/api/version")
        .header("Origin", "https://evil.example")
        .await
        .assert_ok()
        .assert_header_missing("access-control-allow-origin");
}

#[laravel::test]
async fn cors_allows_the_apps_own_origin_on_the_api(app: Application) {
    let app_url = laravel::config().app.url.clone();

    app.get("/api/version")
        .header("Origin", &app_url)
        .await
        .assert_ok()
        .assert_header("access-control-allow-origin", &app_url);
}
