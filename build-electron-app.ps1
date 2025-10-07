# Electron Build Script
Write-Host "Building Ginix Admin Dashboard Electron app..." -ForegroundColor Green
Write-Host "This will create a Windows installer in the dist folder." -ForegroundColor Yellow

# Change to the project directory
Set-Location "E:\Git Projects\Ginix-Admin-Dashboard"

# Run the electron:build script
npm run electron:build

Write-Host "Build complete! Check the dist folder for the installer." -ForegroundColor Green