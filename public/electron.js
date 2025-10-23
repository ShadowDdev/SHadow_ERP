const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const isDev = require("electron-is-dev");
const url = require("url");

// Set up enhanced logging
console.log("========== ELECTRON STARTUP ==========");
console.log("Starting Electron application...");
console.log("App path:", app.getAppPath()); // Log app path early
console.log("Is development:", isDev ? "Yes" : "No");
console.log("Node version:", process.versions.node);
console.log("Electron version:", process.versions.electron);
console.log("Directory (__dirname):", __dirname); // __dirname is where this script is located

// Keep a global reference of the window object
let mainWindow = null;

function createWindow() {
    console.log("Creating browser window...");
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            // Ensure preload path is correct relative to this file (public/preload.js)
            preload: path.join(__dirname, "preload.js"),
            webSecurity: true
        }
    });

    console.log("Setting up Content Security Policy...");
    const cspValue = [
        "default-src 'self' http://localhost:* https://*.supabase.co;",
        "script-src 'self' 'unsafe-inline' http://localhost:* https://*.supabase.co;", // 'unsafe-inline' might be needed for dev
        "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com;",
        "font-src 'self' data: https://fonts.gstatic.com;",
        "img-src 'self' data: blob:;",
        "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co;",
        "worker-src 'self' blob:;",
        "object-src 'none';"
    ].join(" ");
    console.log("Applying CSP:", cspValue);
    mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        callback({
            responseHeaders: {
                ...details.responseHeaders,
                "Content-Security-Policy": [cspValue]
            }
        });
    });

    // Load the app
    const startUrl = isDev
        ? "http://localhost:5004" // Your React dev server port
        : url.format({
              // *** CORRECTED PRODUCTION PATH using app.getAppPath() ***
              pathname: path.join(app.getAppPath(), 'build', 'index.html'),
              protocol: "file:",
              slashes: true,
          });

    console.log("Loading URL:", startUrl);

    // Additional logging specifically for production path debugging
    if (!isDev) {
        const buildIndexPath = path.join(app.getAppPath(), 'build', 'index.html');
        console.log("Running in production mode");
        console.log("Calculated index.html path:", buildIndexPath);
        console.log("File exists:", fs.existsSync(buildIndexPath) ? "Yes" : "No");

        try {
            const buildDir = path.join(app.getAppPath(), 'build');
            console.log("Expected build directory:", buildDir);
            if (fs.existsSync(buildDir)) {
                console.log("Build directory exists. Listing files:");
                fs.readdirSync(buildDir).forEach(file => console.log(" - " + file));
            } else {
                console.log("Build directory DOES NOT EXIST at expected location.");
            }
        } catch (err) {
            console.error("Error accessing build directory:", err);
        }
    }

    mainWindow.loadURL(startUrl).catch(err => {
        console.error("Failed to load URL:", startUrl, err);
        if (!isDev) {
             dialog.showErrorBox("Load Error", `Failed to load application from ${startUrl}. Please check logs.\nError: ${err.message}`);
        }
    });

    if (isDev) {
        mainWindow.webContents.openDevTools({ mode: "detach" });
    }

    mainWindow.on("closed", () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    console.log("Electron app ready, creating window and registering handlers...");
    createWindow();
    registerIpcHandlers();
});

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

// --- IPC HANDLERS ---
function registerIpcHandlers() {
    console.log("Registering IPC handlers (File operations)...");

    // (Kept your existing handlers for file dialogs, read/write file, open folder)
    ipcMain.handle("open-file-dialog", async (event, options) => {
        try {
            console.log("Opening file dialog with options:", options);
            const { canceled, filePaths } = await dialog.showOpenDialog(options);
            return canceled ? [] : filePaths;
        } catch (error) { console.error("Error in open-file-dialog:", error); throw error; }
    });

    ipcMain.handle("save-file-dialog", async (event, options) => {
        try {
            console.log("Opening save dialog with options:", options);
            const { canceled, filePath } = await dialog.showSaveDialog(options);
            return canceled ? null : filePath;
        } catch (error) { console.error("Error in save-file-dialog:", error); throw error; }
    });

    ipcMain.handle("read-file", async (event, filePath) => {
        try {
            console.log(`Reading file: ${filePath}`);
            return fs.readFileSync(filePath, "utf8");
        } catch (error) { console.error(`Failed read file: ${error}`); throw new Error(`Failed read: ${error.message}`); }
    });

    ipcMain.handle("write-file", async (event, filePath, data) => {
        try {
            console.log(`Writing file: ${filePath}`);
            if (typeof data === "string") { fs.writeFileSync(filePath, data, "utf8"); }
            else { fs.writeFileSync(filePath, Buffer.from(data)); }
            return true;
        } catch (error) { console.error(`Failed write file: ${error}`); throw new Error(`Failed write: ${error.message}`); }
    });

    ipcMain.handle("open-containing-folder", async (event, filePath) => { // Takes filePath, opens its directory
        try {
            const dirPath = path.dirname(filePath);
            console.log(`Opening folder: ${dirPath}`);
            await shell.openPath(dirPath); // shell.openPath is simpler
            return true; // Assuming success if no error
        } catch (error) { console.error(`Failed open folder: ${error}`); throw new Error(`Failed open folder: ${error.message}`); }
    });

    ipcMain.handle("open-in-explorer", async (event, filePath) => { // Kept for potential specific needs
        try {
            console.log(`Show item in folder: ${filePath}`);
            shell.showItemInFolder(filePath); // More direct way to highlight file
             return true;
         } catch (error) { console.error(`Failed show item: ${error}`); throw new Error(`Failed show item: ${error.message}`); }
    });

    // *** Removed ipcMain.on('print-labels', ...) handler ***

} // End of registerIpcHandlers