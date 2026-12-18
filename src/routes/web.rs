use laravel::prelude::*;

use crate::http::handlers::{dashboard, editor};

pub fn routes(route: &mut Router) {
    route.get("/", async || Redirect::to("/dashboard"));
    route.get("/dashboard", dashboard::show);
    route.get("/templates", dashboard::templates);
    route.get("/speakers", dashboard::speakers);
    route.get("/models", dashboard::models);
    route.get("/editor", editor::show);

    route.fallback(async || laravel::abort(404));
}
