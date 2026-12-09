use laravel::prelude::*;

use crate::http::handlers::{dashboard, editor, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/dashboard", dashboard::show);
    route.get("/editor", editor::show);

    route.fallback(async || laravel::abort(404));
}
