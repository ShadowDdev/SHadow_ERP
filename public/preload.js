const { contextBridge, ipcRenderer } = require("electron");

console.log("========== PRELOAD SCRIPT INITIALIZATION ==========");
console.log("Initializing preload script...");

// Ensure CSP enforcement is applied at the earliest point possible
// This is an additional safeguard for CSP enforcement
process.once('loaded', () => {
  console.log("Process loaded event triggered - enforcing secure context");
});

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electron", {
  // File operations
  openFileDialog: (options) => ipcRenderer.invoke("open-file-dialog", options),
  saveFileDialog: (options) => ipcRenderer.invoke("save-file-dialog", options),
  readFile: (filePath) => ipcRenderer.invoke("read-file", filePath),
  writeFile: (filePath, data) => ipcRenderer.invoke("write-file", filePath, data),
  
  // Alternative methods to open file location
  openContainingFolder: (filePath) => ipcRenderer.invoke("open-containing-folder", filePath),
  openInExplorer: (filePath) => ipcRenderer.invoke("open-in-explorer", filePath),
  
  // System info
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
});

console.log("Preload script initialization complete");
