use laravel::config::cors::{Allowed, Cors};
use laravel::config::{self, Env};
use laravel::time::ToSpan;

/// The app is a single-page app served from its own origin — the API has no legitimate
/// cross-origin caller. `Allowed::Any` (the framework default) would let any site the user's
/// browser visits read `/api/*` responses (projects, exports, transcripts) while the server
/// runs locally, so origins are pinned to `APP_URL` instead.
#[config::section]
fn cors(env: &Env) -> Cors {
    let app_url: String = env.get("APP_URL").unwrap_or_else(|| "http://localhost:8000".to_owned());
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
