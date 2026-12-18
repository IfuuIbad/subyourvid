use laravel::inertia::{self, Page, props};

pub async fn show() -> Page {
    inertia::render("Dashboard", props! {})
}

/// "Templat" sidebar destination: dashboard-level template library (reuses
/// the editor's TemplatesSection component; see resources/js/pages/TemplatesPage.tsx).
pub async fn templates() -> Page {
    inertia::render("TemplatesPage", props! {})
}

/// "Pembicara" sidebar destination: the cross-project speaker library.
pub async fn speakers() -> Page {
    inertia::render("SpeakersPage", props! {})
}

/// "Model AI" sidebar destination: whisper.cpp model install/download status.
pub async fn models() -> Page {
    inertia::render("ModelsPage", props! {})
}
