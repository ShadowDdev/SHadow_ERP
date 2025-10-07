# Restart Electron Dev Environment
Write-Host "Restarting Ginix Admin Dashboard Electron development environment..." -ForegroundColor Green

# Change to the project directory
Set-Location "E:\Git Projects\Ginix-Admin-Dashboard"

# Kill any running electron processes
Get-Process electron -ErrorAction SilentlyContinue | Stop-Process -ErrorAction SilentlyContinue
Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "react-scripts" } | Stop-Process -ErrorAction SilentlyContinue

# Start the electron:dev script
npm run electron:dev

Write-Host "Development environment started!" -ForegroundColor Green