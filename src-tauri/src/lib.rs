// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod adb;
use adb::{start_logcat, stop_logcat, get_devices, AdbState};

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .manage(AdbState::new())
        .invoke_handler(tauri::generate_handler![greet, start_logcat, stop_logcat, get_devices])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
