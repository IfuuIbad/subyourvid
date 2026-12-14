//! SubYourVid's Windows desktop launcher: a small wry/tao webview window that runs
//! first-run setup (download ffmpeg/whisper-cli, migrate), then spawns the server and
//! queue worker hidden (`CREATE_NO_WINDOW`) and opens the browser — so beta users never
//! see a console window. See docs/qa/design/launcher-mockup.html for the approved design.

#[cfg(windows)]
mod paths;
#[cfg(windows)]
mod process;
#[cfg(windows)]
mod setup;
#[cfg(windows)]
mod tray;
#[cfg(windows)]
mod ui;
#[cfg(windows)]
mod webview2;

#[cfg(windows)]
fn main() {
    windows::run();
}

#[cfg(not(windows))]
fn main() {
    eprintln!("subyourvid-launcher is a Windows-only desktop GUI; nothing to run here.");
}

#[cfg(windows)]
pub enum UserEvent {
    Ui(ui::UiUpdate),
    Ipc(String),
    TrayIcon(tray_icon::TrayIconEvent),
    TrayMenu(tray_icon::menu::MenuEvent),
}

#[cfg(windows)]
mod windows {
    use std::sync::mpsc;
    use std::sync::{Arc, Mutex};

    use tao::dpi::LogicalSize;
    use tao::event::{Event, WindowEvent};
    use tao::event_loop::{ControlFlow, EventLoopBuilder};
    use tao::window::WindowBuilder;
    use wry::WebViewBuilder;
    use wry::http::Request;

    use crate::UserEvent;
    use crate::process;
    use crate::setup::{self, WorkerCommand};
    use crate::tray;
    use crate::ui::{self, Lang, UiUpdate};

    // `lang` is reassigned and immediately read within the same IPC match arm, but
    // rustc's per-invocation analysis of the repeatedly-called event closure can't see
    // that the write persists to later calls — not actually an unused assignment.
    #[allow(unused_assignments)]
    pub fn run() {
        if !crate::webview2::is_installed() {
            crate::webview2::show_missing_dialog();
            return;
        }

        let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();

        let window = WindowBuilder::new()
            .with_title("SubYourVid")
            .with_inner_size(LogicalSize::new(440.0, 480.0))
            .with_decorations(false)
            .with_window_icon(window_icon())
            .build(&event_loop)
            .expect("failed to create launcher window");

        let proxy = event_loop.create_proxy();
        let ipc_proxy = proxy.clone();
        let webview = WebViewBuilder::new()
            .with_html(ui::INDEX_HTML)
            .with_ipc_handler(move |req: Request<String>| {
                let _ = ipc_proxy.send_event(UserEvent::Ipc(req.body().clone()));
            })
            .build(&window)
            .expect("failed to create webview");

        let tray = tray::build().expect("failed to create tray icon");

        let tray_icon_proxy = proxy.clone();
        tray_icon::TrayIconEvent::set_event_handler(Some(move |event| {
            let _ = tray_icon_proxy.send_event(UserEvent::TrayIcon(event));
        }));
        let tray_menu_proxy = proxy.clone();
        tray_icon::menu::MenuEvent::set_event_handler(Some(std::sync::Arc::new(move |event| {
            let _ = tray_menu_proxy.send_event(UserEvent::TrayMenu(event));
        })));

        let servers = Arc::new(Mutex::new(setup::Servers::default()));
        let (cmd_tx, cmd_rx) = mpsc::channel();
        {
            let worker_proxy = proxy.clone();
            let worker_servers = Arc::clone(&servers);
            std::thread::spawn(move || setup::run(worker_proxy, worker_servers, cmd_rx));
        }

        let mut current_url = String::new();
        let mut last_error_log = String::new();
        let mut lang = Lang::Id;

        event_loop.run(move |event, _, control_flow| {
            *control_flow = ControlFlow::Wait;

            match event {
                Event::WindowEvent {
                    event: WindowEvent::CloseRequested,
                    ..
                } => {
                    window.set_visible(false);
                }
                Event::UserEvent(UserEvent::Ui(update)) => {
                    if let UiUpdate::Url(ref url) = update {
                        current_url = url.clone();
                    }
                    if let UiUpdate::Error { ref log, .. } = update {
                        last_error_log = log.clone();
                    }
                    let _ = webview.evaluate_script(&update.script());
                }
                Event::UserEvent(UserEvent::Ipc(command)) => match command.as_str() {
                    "minimize" => window.set_minimized(true),
                    "close" => window.set_visible(false),
                    "drag_window" => {
                        let _ = window.drag_window();
                    }
                    "open_browser" => process::open_browser(&current_url),
                    "stop" => {
                        let _ = cmd_tx.send(WorkerCommand::Stop);
                    }
                    "start_again" => {
                        let _ = cmd_tx.send(WorkerCommand::StartAgain);
                    }
                    "retry" => {
                        let _ = cmd_tx.send(WorkerCommand::Retry);
                    }
                    "copy_log" => process::copy_to_clipboard(&last_error_log),
                    "lang:id" | "lang:en" => {
                        lang = if command == "lang:id" { Lang::Id } else { Lang::En };
                        let _ = webview.evaluate_script(&UiUpdate::Lang(lang).script());
                        tray.set_lang(lang);
                    }
                    _ => {}
                },
                Event::UserEvent(UserEvent::TrayIcon(tray_icon::TrayIconEvent::Click { .. })) => {
                    window.set_visible(true);
                    window.set_focus();
                }
                Event::UserEvent(UserEvent::TrayIcon(_)) => {}
                Event::UserEvent(UserEvent::TrayMenu(menu_event)) => {
                    if menu_event.id == *tray.open.id() {
                        window.set_visible(true);
                        window.set_focus();
                    } else if menu_event.id == *tray.stop.id() {
                        let _ = cmd_tx.send(WorkerCommand::Stop);
                    } else if menu_event.id == *tray.quit.id() {
                        servers.lock().unwrap().kill_all();
                        *control_flow = ControlFlow::Exit;
                    }
                }
                _ => {}
            }
        });
    }

    fn window_icon() -> Option<tao::window::Icon> {
        tao::window::Icon::from_rgba(tray::circle_icon_rgba(32), 32, 32).ok()
    }
}
