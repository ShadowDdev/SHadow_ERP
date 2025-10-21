@echo off
REM Fix Electron CSP Security Issues and Port Configuration

echo ==================================================
echo Ginix Admin Dashboard - CSP Security Fix Utility
echo ==================================================
echo.
echo This utility will:
echo  1. Fix Content Security Policy (CSP) settings
echo  2. Correct port configuration (3000 -^> 5004)
echo  3. Add security verification scripts
echo.
echo [Press any key to continue or Ctrl+C to cancel]
pause > nul

echo.
echo Creating backups of original files...
copy public\electron.js public\electron.js.bak > nul
copy public\preload.js public\preload.js.bak > nul
copy public\index.html public\index.html.bak > nul
echo Backups created successfully!

echo.
echo Running CSP security fix script...
powershell -ExecutionPolicy Bypass -File fix-electron-csp.ps1

echo.
echo ==================================================
echo CSP Security Fix Complete!
echo ==================================================
echo.
echo To run the application with secure settings:
echo   npm run electron:dev
echo.
echo [Press any key to restart the application]
pause > nul

echo.
echo Restarting application with secure settings...
npm run electron:dev