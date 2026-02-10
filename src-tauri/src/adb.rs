use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_shell::ShellExt;
use tauri_plugin_shell::process::CommandEvent;
use std::sync::{Arc, Mutex};
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct AdbDevice {
    pub id: String,
    pub state: String,
}

pub struct AdbState {
    pub child: Arc<Mutex<Option<tauri_plugin_shell::process::CommandChild>>>,
    pub is_running: Arc<Mutex<bool>>,
}

impl AdbState {
    pub fn new() -> Self {
        Self {
            child: Arc::new(Mutex::new(None)),
            is_running: Arc::new(Mutex::new(false)),
        }
    }
}

#[tauri::command]
pub async fn get_devices(app: AppHandle) -> Result<Vec<AdbDevice>, String> {
    let sidecar_command = app.shell().sidecar("adb").map_err(|e| e.to_string())?;
    
    let output = sidecar_command.args(["devices"])
        .output()
        .await
        .map_err(|e| e.to_string())?;
        
    let stdout = String::from_utf8_lossy(&output.stdout);
    
    let mut devices = Vec::new();
    
    // Parse "List of devices attached\n<id>\t<state>\n..."
    for line in stdout.lines().skip(1) { // Skip header
        if line.trim().is_empty() { continue; }
        
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 2 {
             devices.push(AdbDevice {
                 id: parts[0].to_string(),
                 state: parts[1].to_string(),
             });
        }
    }
    
    Ok(devices)
}

#[tauri::command]
pub async fn start_logcat(app: AppHandle, state: tauri::State<'_, AdbState>, device_id: Option<String>) -> Result<String, String> {
    {
        let running = state.is_running.lock().unwrap();
        if *running {
            return Ok("Logcat is already running".to_string());
        }
    }

    let sidecar_command = app.shell().sidecar("adb").map_err(|e| e.to_string())?;
    
    // Build args
    let mut args = Vec::new();
    if let Some(id) = device_id {
        args.push("-s".to_string());
        args.push(id);
    }
    args.push("logcat".to_string());
    args.push("-v".to_string());
    args.push("threadtime".to_string());

    let (mut rx, child) = sidecar_command
        .args(args)
        .spawn()
        .map_err(|e| e.to_string())?;

    {
        let mut child_guard = state.child.lock().unwrap();
        *child_guard = Some(child);
        let mut running = state.is_running.lock().unwrap();
        *running = true;
    }

    let is_running = state.is_running.clone();
    let app_handle = app.clone();

    tauri::async_runtime::spawn(async move {
        while let Some(event) = rx.recv().await {
            if !*is_running.lock().unwrap() {
                break;
            }
            
            match event {
                CommandEvent::Stdout(line_bytes) => {
                     let chunk = String::from_utf8_lossy(&line_bytes);
                     for line in chunk.split('\n') {
                        if !line.is_empty() {
                            let _ = app_handle.emit("log-message", line);
                        }
                     }
                }
                CommandEvent::Stderr(line_bytes) => {
                     let line = String::from_utf8_lossy(&line_bytes);
                     eprintln!("ADB Stderr: {}", line);
                }
                CommandEvent::Terminated(_) => {
                    let mut running = is_running.lock().unwrap();
                    *running = false;
                    let _ = app_handle.emit("logcat-stopped", "PROCESS_TERMINATED");
                    break;
                }
                _ => {}
            }
        }
    });

    Ok("Logcat started".to_string())
}

#[tauri::command]
pub async fn stop_logcat(state: tauri::State<'_, AdbState>) -> Result<String, String> {
    {
        let mut running = state.is_running.lock().unwrap();
        if !*running {
            return Ok("Logcat is not running".to_string());
        }
        *running = false;
    }

    let child_opt = {
        let mut child_guard = state.child.lock().unwrap();
        child_guard.take()
    };

    if let Some(child) = child_opt {
        let _ = child.kill();
    }
    
    Ok("Logcat stopped".to_string())
}
