import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export async function getDevices() {
  return await invoke("get_devices");
}

export async function startLogcat(deviceId = null) {
  return await invoke("start_logcat", { deviceId });
}

export async function stopLogcat() {
  return await invoke("stop_logcat");
}

export async function onLogMessage(callback) {
  return await listen("log-message", (event) => {
    callback(event.payload);
  });
}
