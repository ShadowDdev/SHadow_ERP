# PowerShell script to replace electron.js and preload.js with new implementations

# Display what we're doing
Write-Host "Replacing electron files with new implementations..." -ForegroundColor Cyan

# Define file paths
$electronSrc = ".\public\electron-new.js"
$electronDest = ".\public\electron.js"
$preloadSrc = ".\public\preload-new.js"
$preloadDest = ".\public\preload.js"

# Backup existing files
if (Test-Path $electronDest) {
    Write-Host "Backing up $electronDest to $electronDest.bak" -ForegroundColor Yellow
    Copy-Item -Path $electronDest -Destination "$electronDest.bak" -Force
}

if (Test-Path $preloadDest) {
    Write-Host "Backing up $preloadDest to $preloadDest.bak" -ForegroundColor Yellow
    Copy-Item -Path $preloadDest -Destination "$preloadDest.bak" -Force
}

# Check if new files exist
if (-not (Test-Path $electronSrc)) {
    Write-Host "ERROR: $electronSrc not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $preloadSrc)) {
    Write-Host "ERROR: $preloadSrc not found!" -ForegroundColor Red
    exit 1
}

# Copy new files to replace existing ones
Write-Host "Copying $electronSrc to $electronDest" -ForegroundColor Green
Copy-Item -Path $electronSrc -Destination $electronDest -Force

Write-Host "Copying $preloadSrc to $preloadDest" -ForegroundColor Green
Copy-Item -Path $preloadSrc -Destination $preloadDest -Force

Write-Host "Files replaced successfully!" -ForegroundColor Cyan
Write-Host "Restart the application to apply changes." -ForegroundColor Yellow