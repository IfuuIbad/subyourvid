//! System tray icon: left-click (or the "Open" item) restores the window, "Stop" ends
//! the server/queue worker but keeps the launcher running, "Quit" ends the launcher too.
//! Closing the main window never quits the app — only "Quit" here does.

use tray_icon::menu::{Menu, MenuItem};
use tray_icon::{Icon, TrayIcon, TrayIconBuilder};

use crate::ui::Lang;

const ICON_SIZE: u32 = 32;

pub struct Tray {
    _icon: TrayIcon,
    pub open: MenuItem,
    pub stop: MenuItem,
    pub quit: MenuItem,
}

impl Tray {
    pub fn set_lang(&self, lang: Lang) {
        let (open, stop, quit) = match lang {
            Lang::Id => ("Buka SubYourVid", "Berhenti", "Keluar"),
            Lang::En => ("Open SubYourVid", "Stop", "Quit"),
        };
        self.open.set_text(open);
        self.stop.set_text(stop);
        self.quit.set_text(quit);
    }
}

pub fn build() -> Result<Tray, Box<dyn std::error::Error>> {
    let open = MenuItem::new("Buka SubYourVid", true, None);
    let stop = MenuItem::new("Berhenti", true, None);
    let quit = MenuItem::new("Keluar", true, None);

    let menu = Menu::new();
    menu.append(&open)?;
    menu.append(&stop)?;
    menu.append(&quit)?;

    let icon = Icon::from_rgba(circle_icon_rgba(ICON_SIZE), ICON_SIZE, ICON_SIZE).expect("valid icon buffer");
    let tray = TrayIconBuilder::new()
        .with_menu(Box::new(menu))
        .with_tooltip("SubYourVid")
        .with_icon(icon)
        .build()?;

    Ok(Tray {
        _icon: tray,
        open,
        stop,
        quit,
    })
}

/// A solid `--sy-accent` circle on a transparent background — the same dot used as the
/// logo mark in the titlebar, generated at runtime instead of shipping an `.ico` asset.
pub fn circle_icon_rgba(size: u32) -> Vec<u8> {
    let radius = size as f32 / 2.0;
    let mut buf = Vec::with_capacity((size * size * 4) as usize);
    for y in 0..size {
        for x in 0..size {
            let dx = x as f32 + 0.5 - radius;
            let dy = y as f32 + 0.5 - radius;
            if (dx * dx + dy * dy).sqrt() <= radius {
                buf.extend_from_slice(&[0x2F, 0x6F, 0xEB, 0xFF]);
            } else {
                buf.extend_from_slice(&[0, 0, 0, 0]);
            }
        }
    }
    buf
}
