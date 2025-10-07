Write-Host "Fixing Electron Files..." -ForegroundColor Cyan

# Backup existing files
Write-Host "Creating backups..." -ForegroundColor Yellow
if (Test-Path "public\electron.js") {
    Copy-Item -Path "public\electron.js" -Destination "public\electron.js.backup.$(Get-Date -Format 'yyyyMMddHHmmss')" -Force
}
if (Test-Path "public\preload.js") {
    Copy-Item -Path "public\preload.js" -Destination "public\preload.js.backup.$(Get-Date -Format 'yyyyMMddHHmmss')" -Force
}

# Create new electron.js file
Write-Host "Creating new electron.js..." -ForegroundColor Green
$electronContent = @'
const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const isDev = require("electron-is-dev");
const url = require("url");

// Set up enhanced logging
console.log("========== ELECTRON STARTUP ==========");
console.log("Starting Electron application...");
console.log("App path:", app.getAppPath());
console.log("Is development:", isDev ? "Yes" : "No");
console.log("Node version:", process.versions.node);
console.log("Electron version:", process.versions.electron);
console.log("Chrome version:", process.versions.chrome);
console.log("Directory:", __dirname);

// Keep a global reference of the window object
let mainWindow = null;

function createWindow() {
  console.log("Creating browser window...");
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
      webSecurity: true
    }
  });

  console.log("Setting up Content Security Policy...");
  // Set Content Security Policy
  mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [
          "default-src 'self' http://localhost:* https://*.slant.co https://*.gstatic.com;", 
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:*;",
          "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com https://*.slant.co https://*.gstatic.com;",
          "font-src 'self' data: https://fonts.gstatic.com https://*.slant.co https://www.slant.co https://*.googleapis.com *;",
          "img-src 'self' data: blob: https://*.slant.co;"
        ].join(" ")
      }
    });
  });

  // Load the app
  const startUrl = isDev 
    ? "http://localhost:5004" 
    : url.format({
        pathname: path.join(__dirname, "../build/index.html"),
        protocol: "file:",
        slashes: true,
      });
  
  console.log("Loading URL:", startUrl);
  mainWindow.loadURL(startUrl);

  // Open DevTools if in development
  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: "detach" });
  }

  // Emitted when the window is closed
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Create window when Electron has finished initialization
app.whenReady().then(() => {
  console.log("Electron app ready, creating window and registering handlers...");
  createWindow();
  
  // Register IPC handlers
  registerIpcHandlers();
});

// Quit when all windows are closed
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Register all IPC handlers
function registerIpcHandlers() {
  console.log("Registering IPC handlers...");
  
  // Open file dialog
  ipcMain.handle("open-file-dialog", async (event, options) => {
    try {
      console.log("Opening file dialog with options:", options);
      const { canceled, filePaths } = await dialog.showOpenDialog(options);
      return canceled ? [] : filePaths;
    } catch (error) {
      console.error("Error in open-file-dialog handler:", error);
      throw error;
    }
  });

  // Save file dialog
  ipcMain.handle("save-file-dialog", async (event, options) => {
    try {
      console.log("Opening save dialog with options:", options);
      const { canceled, filePath } = await dialog.showSaveDialog(options);
      return canceled ? null : filePath;
    } catch (error) {
      console.error("Error in save-file-dialog handler:", error);
      throw error;
    }
  });

  // Read file
  ipcMain.handle("read-file", async (event, filePath) => {
    try {
      console.log(`Reading file from: ${filePath}`);
      return fs.readFileSync(filePath, "utf8");
    } catch (error) {
      console.error(`Failed to read file: ${error}`);
      throw new Error(`Failed to read file: ${error.message}`);
    }
  });

  // Write file
  ipcMain.handle("write-file", async (event, filePath, data) => {
    try {
      console.log(`Writing file to: ${filePath}`);
      if (typeof data === "string") {
        fs.writeFileSync(filePath, data, "utf8");
      } else {
        fs.writeFileSync(filePath, Buffer.from(data));
      }
      return true;
    } catch (error) {
      console.error(`Failed to write file: ${error}`);
      throw new Error(`Failed to write file: ${error.message}`);
    }
  });

  // Open containing folder
  ipcMain.handle("open-containing-folder", async (event, folderPath) => {
    try {
      console.log(`Opening folder: ${folderPath}`);
      const result = await shell.openPath(path.dirname(folderPath));
      console.log(`Open folder result: ${result}`);
      return result === "";
    } catch (error) {
      console.error(`Failed to open folder: ${error}`);
      throw new Error(`Failed to open folder: ${error.message}`);
    }
  });

  // Alternate method to open in explorer
  ipcMain.handle("open-in-explorer", async (event, filePath) => {
    try {
      console.log(`Opening path in explorer: ${filePath}`);
      // On Windows, use explorer.exe to open the directory
      if (process.platform === "win32") {
        const directoryPath = path.dirname(filePath);
        require("child_process").exec(`explorer.exe "${directoryPath}"`);
        return true;
      } else {
        return shell.openPath(path.dirname(filePath)) === "";
      }
    } catch (error) {
      console.error(`Failed to open in explorer: ${error}`);
      throw new Error(`Failed to open in explorer: ${error.message}`);
    }
  });
}
'@
Set-Content -Path "public\electron.js" -Value $electronContent

# Create new preload.js file
Write-Host "Creating new preload.js..." -ForegroundColor Green
$preloadContent = @'
const { contextBridge, ipcRenderer } = require("electron");

console.log("========== PRELOAD SCRIPT INITIALIZATION ==========");
console.log("Initializing preload script...");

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
'@
Set-Content -Path "public\preload.js" -Value $preloadContent

Write-Host "Electron files have been fixed!" -ForegroundColor Cyan
Write-Host "Run 'npm run electron:dev' to start the application" -ForegroundColor Green