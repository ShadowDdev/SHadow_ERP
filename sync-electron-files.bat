@echo off
echo Synchronizing Electron files...

REM Check if electron-new.js exists and handle it
IF EXIST "public\electron-new.js" (
    echo Backing up existing public/electron.js as public/electron.js.bak
    copy /Y public\electron.js public\electron.js.bak
    
    echo Moving public/electron-new.js to public/electron.js
    move /Y public\electron-new.js public\electron.js
)

REM Fix Content Security Policy in electron.js
echo Updating Content Security Policy in public/electron.js
powershell -Command "(Get-Content -Raw public\electron.js) -replace '\"style-src ''self'' ''unsafe-inline'' https://fonts.googleapis.com https://\*.slant.co;\"', '\"style-src ''self'' ''unsafe-inline'' https://fonts.googleapis.com https://*.slant.co https://*.gstatic.com http://localhost:*;\"' | Set-Content public\electron.js"

echo Sync completed successfully!