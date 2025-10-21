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
  
  // Define our CSP - store it in a variable for better logging
  const cspValue = [
    "default-src 'self' http://localhost:* https://*.supabase.co;", 
    "script-src 'self' 'unsafe-inline' http://localhost:* https://*.supabase.co;",
    "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com;",
    "font-src 'self' data: https://fonts.gstatic.com;",
    "img-src 'self' data: blob:;",
    "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co;",
    "worker-src 'self' blob:;",
    "object-src 'none';"
  ].join(" ");
  
  // Log the CSP being applied
  console.log("Applying CSP:", cspValue);
  
  // Set Content Security Policy (Secure version) - applies to ALL sessions
  mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [cspValue]
      }
    });
  });

  // Load the app
  // Use port 5004 to match package.json scripts
const startUrl = isDev
  ? "http://localhost:5004"
  : url.format({
      pathname: path.join(__dirname, "index.html"),
      protocol: "file:",
      slashes: true,
    });
  
  console.log("Loading URL:", startUrl);
  // Additional logging for production mode
  if (!isDev) {
      const indexPath = path.join(__dirname, "index.html");
      console.log("Running in production mode");
      console.log("__dirname is:", __dirname);
      console.log("Looking for index.html at:", indexPath);
      console.log("File exists:", fs.existsSync(indexPath) ? "Yes" : "No");
    
    // List files in build directory
    try {
      const buildDir = path.join(__dirname, "../build");
      console.log("Build directory:", buildDir);
      if (fs.existsSync(buildDir)) {
        console.log("Build directory exists, listing files:");
        fs.readdirSync(buildDir).forEach(file => {
          console.log(" - " + file);
        });
      } else {
        console.log("Build directory does not exist");
      }
    } catch (err) {
      console.error("Error listing build directory:", err);
    }
  }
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

