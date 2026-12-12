use laravel::config::cors::{Allowed, Cors};
use laravel::config::{self, Env};
use laravel::time::ToSpan;

/// The app is a single-page app served from its own origin — the API has no legitimate
/// cross-origin caller. `Allowed::Any` (the framework default) would let any site the user's
/// browser visits read `/api/*` responses (projects, exports, transcripts) while the server
/// runs locally, so origins are pinned to `APP_URL` instead.
#[config::section]
fn cors(env: &Env) -> Cors {
    // Must mirror the framework's `app.url` exactly (laravel-rust-core: env APP_URL,
    // trailing slash trimmed, default "http://localhost") — a second default here made
    // CI (no APP_URL) send Origin http://localhost while CORS allowed localhost:8000,
    // failing cors_allows_the_apps_own_origin_on_the_api.
    let app_url: String = env
        .get::<String>("APP_URL")
        .map(|url| url.trim_end_matches('/').to_owned())
        .unwrap_or_else(|| "http://localhost".to_owned());
    Cors {
        paths: vec!["api/*".to_owned()],
        methods: Allowed::Any,
        origins: Allowed::only([app_url]),
        origin_patterns: Vec::new(),
        headers: Allowed::Any,
        exposed_headers: Vec::new(),
        max_age: Some(0.seconds().into()),
        credentials: false,
    }
}
