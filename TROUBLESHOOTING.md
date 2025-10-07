# Troubleshooting Guide

## Enhanced Logging Tools

This project includes enhanced diagnostic tools to help troubleshoot issues with the Electron development environment:

### Diagnostic Script

Run the diagnostic script to check for common issues:

```powershell
.\diagnose-electron.ps1
```

Or using the batch file:

```
diagnose-electron.bat
```

This script will:
- Check Node.js and npm versions
- Verify that all required dependencies are installed
- Check for the existence of critical files
- Check if port 5004 is available
- Provide recommendations based on the findings

### Running with Enhanced Logging

To run the application with enhanced logging:

```powershell
.\start-electron-dev.ps1
```

This will:
- Create a logs directory if it doesn't exist
- Save detailed logs to `logs/electron-dev-TIMESTAMP.log`
- Enable various Electron debug flags
- Output logs to both the console and log file

### Debugging Option

If you need more detailed debugging capabilities:

```
npm run electron:debug
```

This starts Electron with Node.js inspector enabled on port 5858, allowing you to connect Chrome DevTools for debugging.

## Port Issues

If you encounter an error message like "Something is already running on port 5004" when trying to start the development server, follow these steps:

1. Check if any processes are using the port:
   ```powershell
   netstat -ano | findstr :5004
   ```

2. Find and terminate the process using the port:
   ```powershell
   # Get the PID (Process ID)
   $processId = (Get-NetTCPConnection -LocalPort 5004).OwningProcess
   
   # Get the process name
   Get-Process -Id $processId
   
   # Kill the process
   taskkill /F /PID $processId
   ```

3. If needed, change the port in these files:
   - `package.json`: Update the `start` script to use a different port
   ```json
   "scripts": {
     "start": "set PORT=5005 && react-scripts start",
     ...
   }
   ```
   
   - `package.json`: Update the `electron:dev` script to match the port
   ```json
   "scripts": {
     "electron:dev": "concurrently \"cross-env BROWSER=none npm start\" \"wait-on http://localhost:5005 && npx electron . --enable-logging --trace-warnings --verbose\"",
     ...
   }
   ```
   
   - `public/electron.js`: Update the start URL to match the port
   ```javascript
   const startUrl = isDev 
     ? 'http://localhost:5005' 
     : url.format({
         pathname: path.join(__dirname, '../build/index.html'),
         protocol: 'file:',
         slashes: true,
       });
   ```
   
   - Also update the port in `electron.js` if needed

4. Start the development server again using:
   ```powershell
   .\start-electron-dev.ps1
   ```

## Electron Not Starting

If Electron is not starting after the React development server has started:

1. Check the logs in the `logs` directory for specific error messages
2. Run the diagnostics tool:
   ```powershell
   .\diagnose-electron.ps1
   ```
3. Verify that both `electron.js` and `preload.js` exist in the `public` directory
4. Try reinstalling Electron:
   ```powershell
   npm uninstall electron electron-builder electron-is-dev
   npm install electron@latest electron-builder@latest electron-is-dev@latest --save-dev
   ```
5. Make sure the main field in package.json is correct:
   ```json
   "main": "public/electron.js",
   ```
6. Try the direct debug command:
   ```powershell
   npx electron . --enable-logging --trace-warnings
   ```

## File Path Issues

If you see errors about file paths:

1. Make sure all paths in `electron.js` use the correct path separators for Windows (`\`)
2. Use `path.join()` for constructing file paths
3. Check that icon paths and other resources are correctly referenced

## Browserslist Warning

If you see a warning about an outdated browserslist database, run:
```powershell
npx update-browserslist-db@latest
```

## React Peer Dependencies

Some warnings about peer dependencies (like those from react-slidedown) can be safely ignored if the application is working correctly. These warnings occur because some packages haven't been updated to support React 18.

## Content Security Policy Issues

If you see errors like "Refused to load the font... because it violates the following Content Security Policy directive", it means that CSP is preventing certain resources from loading.

We've added a solution that modifies the CSP headers in both `electron.js` and `public/electron.js`. If you're still experiencing these issues:

1. Run the synchronization script to ensure both files are updated:
   ```powershell
   .\sync-electron-files.ps1
   ```

2. If issues persist, try using the reset script to completely rebuild the environment:
   ```powershell
   .\reset-electron-dev.ps1
   ```

3. If you add additional external resources (fonts, images, scripts), you may need to modify the CSP headers in both `electron.js` and `public/electron.js` to include those domains.

4. To manually fix CSP issues, locate these lines in both Electron files:
   ```javascript
   'Content-Security-Policy': [
     "default-src 'self' http://localhost:* https://*.slant.co https://*.gstatic.com;", 
     "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:*;",
     "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;",
     "font-src 'self' data: https://fonts.gstatic.com https://*.slant.co https://*.gstatic.com;",
     "img-src 'self' data: blob: https://*.slant.co;"
   ]
   ```
   
   And add any additional domains as needed.