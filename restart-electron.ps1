# Restart Electron Script
Write-Host "Stopping any running Electron and Node processes..." -ForegroundColor Yellow

# Kill any running electron processes
Get-Process electron -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "Killing electron process: $($_.Id)" -ForegroundColor Red
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}

# Kill any running node processes that might be related to our React app
Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "*\node.exe" } | ForEach-Object {
    Write-Host "Killing node process: $($_.Id)" -ForegroundColor Red
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}

Write-Host "All processes stopped." -ForegroundColor Green
Start-Sleep -Seconds 2

Write-Host "Starting Ginix Admin Dashboard in Electron development mode..." -ForegroundColor Green

# Change to the project directory
Set-Location "E:\Git Projects\Ginix-Admin-Dashboard"

# Run the electron:dev script
npm run electron:dev