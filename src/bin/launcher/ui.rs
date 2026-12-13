//! The launcher's window content: the approved `docs/qa/design/launcher-mockup.html`
//! panels, wired to real state instead of the mockup's dev-only switcher. Rust pushes
//! updates into the page by evaluating small JS calls (see `index.html`'s `<script>`).

pub const INDEX_HTML: &str = include_str!("ui/index.html");

#[derive(Clone, Copy)]
pub enum Panel {
    FirstRun,
    Ready,
    Running,
    Stopped,
    Error,
}

impl Panel {
    fn as_str(self) -> &'static str {
        match self {
            Panel::FirstRun => "firstrun",
            Panel::Ready => "ready",
            Panel::Running => "running",
            Panel::Stopped => "stopped",
            Panel::Error => "error",
        }
    }
}

#[derive(Clone, Copy)]
pub enum Lang {
    Id,
    En,
}

impl Lang {
    fn as_str(self) -> &'static str {
        match self {
            Lang::Id => "id",
            Lang::En => "en",
        }
    }
}

#[derive(Clone, Copy)]
pub enum StepStatus {
    Pending,
    Active,
    Done,
}

impl StepStatus {
    fn as_str(self) -> &'static str {
        match self {
            StepStatus::Pending => "pending",
            StepStatus::Active => "active",
            StepStatus::Done => "done",
        }
    }
}

/// The 4 first-run steps shown in the mockup, in display order.
#[derive(Clone, Copy)]
pub enum Step {
    PrepareFolders = 0,
    Ffmpeg = 1,
    WhisperCli = 2,
    Migrate = 3,
}

pub enum UiUpdate {
    Panel(Panel),
    Lang(Lang),
    Phase {
        id: &'static str,
        en: &'static str,
    },
    Progress {
        bytes: u64,
        total: u64,
    },
    Step(Step, StepStatus),
    Url(String),
    Error {
        title_id: String,
        title_en: String,
        detail_id: String,
        detail_en: String,
        log: String,
    },
}

impl UiUpdate {
    pub fn script(&self) -> String {
        match self {
            UiUpdate::Panel(panel) => format!("setPanel('{}')", panel.as_str()),
            UiUpdate::Lang(lang) => format!("setLang('{}')", lang.as_str()),
            UiUpdate::Phase { id, en } => format!("setPhase('{}', '{}')", js_string(id), js_string(en)),
            UiUpdate::Progress { bytes, total } => format!("setProgress({bytes}, {total})"),
            UiUpdate::Step(step, status) => format!("setStep({}, '{}')", *step as u8, status.as_str()),
            UiUpdate::Url(url) => format!("setUrl('{}')", js_string(url)),
            UiUpdate::Error {
                title_id,
                title_en,
                detail_id,
                detail_en,
                log,
            } => format!(
                "setError('{}', '{}', '{}', '{}', '{}')",
                js_string(title_id),
                js_string(title_en),
                js_string(detail_id),
                js_string(detail_en),
                js_string(log),
            ),
        }
    }
}

/// Escapes a string for embedding inside a single-quoted JS string literal.
fn js_string(value: &str) -> String {
    value
        .replace('\\', "\\\\")
        .replace('\'', "\\'")
        .replace('\n', "\\n")
        .replace('\r', "")
}
