# Replace Electron files with new versions

Write-Host "Replacing Electron files with new versions..." -ForegroundColor Yellow

# Check if backup already exists
if (-not (Test-Path "E:\Git Projects\Ginix-Admin-Dashboard\public\electron.js.bak")) {
    # Create backup of original files
    Write-Host "Creating backups of original files..." -ForegroundColor Cyan
    Copy-Item -Path "E:\Git Projects\Ginix-Admin-Dashboard\public\electron.js" -Destination "E:\Git Projects\Ginix-Admin-Dashboard\public\electron.js.bak"
    Copy-Item -Path "E:\Git Projects\Ginix-Admin-Dashboard\public\preload.js" -Destination "E:\Git Projects\Ginix-Admin-Dashboard\public\preload.js.bak"
} else {
    Write-Host "Backups already exist, skipping backup step..." -ForegroundColor Cyan
}

# Replace files with new versions
Write-Host "Replacing files..." -ForegroundColor Cyan
Copy-Item -Path "E:\Git Projects\Ginix-Admin-Dashboard\public\electron-new.js" -Destination "E:\Git Projects\Ginix-Admin-Dashboard\public\electron.js" -Force
Copy-Item -Path "E:\Git Projects\Ginix-Admin-Dashboard\public\preload-new.js" -Destination "E:\Git Projects\Ginix-Admin-Dashboard\public\preload.js" -Force

Write-Host "Files replaced successfully!" -ForegroundColor Green