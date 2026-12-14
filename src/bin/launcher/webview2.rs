//! WebView2 Runtime presence check. The launcher's UI is a webview, so a machine
//! without the runtime can't render our normal error panel — this has to run before
//! any window is created, with a plain Win32 message box as the only fallback.

use windows_sys::Win32::UI::WindowsAndMessaging::{MB_ICONERROR, MB_OK, MessageBoxW};
use winreg::RegKey;
use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};

const CLIENT_GUID: &str = "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";

/// Mirrors Microsoft's documented detection approach: a non-empty, non-zero `pv` value
/// under the Evergreen WebView2 Runtime's EdgeUpdate client key means it's installed.
pub fn is_installed() -> bool {
    let candidates = [
        (
            HKEY_LOCAL_MACHINE,
            format!("SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{CLIENT_GUID}"),
        ),
        (
            HKEY_LOCAL_MACHINE,
            format!("SOFTWARE\\Microsoft\\EdgeUpdate\\Clients\\{CLIENT_GUID}"),
        ),
        (
            HKEY_CURRENT_USER,
            format!("SOFTWARE\\Microsoft\\EdgeUpdate\\Clients\\{CLIENT_GUID}"),
        ),
    ];

    candidates.iter().any(|(hive, path)| {
        RegKey::predef(*hive)
            .open_subkey(path)
            .and_then(|key| key.get_value::<String, _>("pv"))
            .is_ok_and(|version| !version.is_empty() && version != "0.0.0.0")
    })
}

pub fn show_missing_dialog() {
    let text = to_wide(
        "SubYourVid butuh komponen Microsoft Edge WebView2 Runtime yang belum terpasang. \
         Unduh dari https://developer.microsoft.com/microsoft-edge/webview2/ lalu jalankan SubYourVid lagi.\n\n\
         SubYourVid needs the Microsoft Edge WebView2 Runtime, which isn't installed yet. \
         Download it from https://developer.microsoft.com/microsoft-edge/webview2/ and run SubYourVid again.",
    );
    let title = to_wide("SubYourVid");

    unsafe {
        MessageBoxW(
            std::ptr::null_mut(),
            text.as_ptr(),
            title.as_ptr(),
            MB_ICONERROR | MB_OK,
        );
    }
}

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}
