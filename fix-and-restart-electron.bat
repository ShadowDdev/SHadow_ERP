@echo off
REM Fix Electron CSP and restart the application
echo Fixing Electron Content Security Policy...

REM Create backups
copy public\electron.js public\electron.js.bak > nul
copy public\index.html public\index.html.bak > nul
echo Created backups of original files

REM Apply security fix
powershell -ExecutionPolicy Bypass -File fix-secure-csp.ps1

echo.
echo ======================================
echo Security fix applied successfully!
echo.
echo Now restarting the application...
echo ======================================
echo.

REM Restart the application with electron:dev script
npm run electron:dev