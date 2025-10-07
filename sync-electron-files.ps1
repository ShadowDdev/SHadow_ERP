Write-Host "Synchronizing Electron files..." -ForegroundColor Cyan

# Check if electron-new.js exists and handle it
if (Test-Path "public\electron-new.js") {
    Write-Host "Backing up existing public/electron.js as public/electron.js.bak" -ForegroundColor Yellow
    Copy-Item -Path "public\electron.js" -Destination "public\electron.js.bak" -Force
    
    Write-Host "Moving public/electron-new.js to public/electron.js" -ForegroundColor Green
    Move-Item -Path "public\electron-new.js" -Destination "public\electron.js" -Force
}

# Fix Content Security Policy in electron.js
Write-Host "Updating Content Security Policy in public/electron.js" -ForegroundColor Green
$content = Get-Content -Raw "public\electron.js"
$updatedContent = $content -replace "'Content-Security-Policy': \[([\s\S]*?)\]", "'Content-Security-Policy': [
          `"default-src 'self' http://localhost:* https://*.slant.co https://*.gstatic.com;`", 
          `"script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:*;`",
          `"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.slant.co https://*.gstatic.com http://localhost:*;`",
          `"font-src 'self' data: https://fonts.gstatic.com https://*.slant.co https://www.slant.co https://*.googleapis.com *;`",
          `"img-src 'self' data: blob: https://*.slant.co;`"
        ].join(' ')"
Set-Content -Path "public\electron.js" -Value $updatedContent

Write-Host "Sync completed successfully!" -ForegroundColor Cyan