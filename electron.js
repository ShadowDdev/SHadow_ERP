const { app, BrowserWindow, ipcMain, dialog, shell, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const isDev = require('electron-is-dev');
const url = require('url');

// Keep a global reference of the window object
let mainWindow = null;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    fullscreen: true,
    frame: false,
    kiosk: true,
    icon: path.join(__dirname, 'build-resources/icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the app
  const startUrl = isDev 
    ? 'http://localhost:5000' 
    : url.format({
        pathname: path.join(__dirname, 'build/index.html'),
        protocol: 'file:',
        slashes: true,
      });
  
  mainWindow.loadURL(startUrl);

  // Open DevTools if in development
  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  // Emitted when the window is closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Set up global keyboard shortcuts for fullscreen controls
  
  // F11 to toggle fullscreen mode
  globalShortcut.register('F11', () => {
    const isFullScreen = mainWindow.isFullScreen();
    mainWindow.setFullScreen(!isFullScreen);
    mainWindow.setKiosk(!isFullScreen);
  });
  
  // Escape key to exit fullscreen/kiosk mode (but not close the app)
  globalShortcut.register('Escape', () => {
    if (mainWindow.isFullScreen() || mainWindow.isKiosk) {
      mainWindow.setKiosk(false);
      mainWindow.setFullScreen(false);
    }
  });
  
  // Alt+F4 functionality is preserved by default for closing the app
}

// Create window when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();
  
  // Register IPC handlers
  registerIpcHandlers();
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Unregister all shortcuts when app is about to quit
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Register all IPC handlers
function registerIpcHandlers() {
  // Open file dialog
  ipcMain.handle('open-file-dialog', async (event, options) => {
    try {
      console.log('Opening file dialog with options:', options);
      const { canceled, filePaths } = await dialog.showOpenDialog(options);
      return canceled ? [] : filePaths;
    } catch (error) {
      console.error('Error in open-file-dialog handler:', error);
      throw error;
    }
  });

  // Save file dialog
  ipcMain.handle('save-file-dialog', async (event, options) => {
    try {
      console.log('Opening save dialog with options:', options);
      const { canceled, filePath } = await dialog.showSaveDialog(options);
      return canceled ? null : filePath;
    } catch (error) {
      console.error('Error in save-file-dialog handler:', error);
      throw error;
    }
  });

  // Read file
  ipcMain.handle('read-file', async (event, filePath) => {
    try {
      console.log(`Reading file from: ${filePath}`);
      return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
      console.error(`Failed to read file: ${error}`);
      throw new Error(`Failed to read file: ${error.message}`);
    }
  });

  // Write file
  ipcMain.handle('write-file', async (event, filePath, data) => {
    try {
      console.log(`Writing file to: ${filePath}`);
      if (typeof data === 'string') {
        fs.writeFileSync(filePath, data, 'utf8');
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
  ipcMain.handle('open-containing-folder', async (event, folderPath) => {
    try {
      console.log(`Opening folder: ${folderPath}`);
      const result = await shell.openPath(path.dirname(folderPath));
      console.log(`Open folder result: ${result}`);
      return result === '';
    } catch (error) {
      console.error(`Failed to open folder: ${error}`);
      throw new Error(`Failed to open folder: ${error.message}`);
    }
  });

  // Alternate method to open in explorer
  ipcMain.handle('open-in-explorer', async (event, filePath) => {
    try {
      console.log(`Opening path in explorer: ${filePath}`);
      // On Windows, use explorer.exe to open the directory
      if (process.platform === 'win32') {
        const directoryPath = path.dirname(filePath);
        require('child_process').exec(`explorer.exe "${directoryPath}"`);
        return true;
      } else {
        return shell.openPath(path.dirname(filePath)) === '';
      }
    } catch (error) {
      console.error(`Failed to open in explorer: ${error}`);
      throw new Error(`Failed to open in explorer: ${error.message}`);
    }
  });

  // Fullscreen control handlers
  ipcMain.handle('toggle-fullscreen', () => {
    if (!mainWindow) return false;
    const isFullScreen = mainWindow.isFullScreen();
    mainWindow.setFullScreen(!isFullScreen);
    mainWindow.setKiosk(!isFullScreen);
    return !isFullScreen;
  });

  ipcMain.handle('exit-fullscreen', () => {
    if (!mainWindow) return false;
    mainWindow.setFullScreen(false);
    mainWindow.setKiosk(false);
    return true;
  });

  ipcMain.handle('is-fullscreen', () => {
    if (!mainWindow) return false;
    return mainWindow.isFullScreen();
  });
}