# Run the Electron app with debug logging enabled
Write-Host "Running Electron app with debug logging..." -ForegroundColor Cyan

$env:ELECTRON_ENABLE_LOGGING = "true"
$env:ELECTRON_ENABLE_STACK_DUMPING = "true"
$env:ELECTRON_DEBUG_CRASH_REPORTER = "true"

# Set path to the packaged executable
$executablePath = Join-Path $PSScriptRoot "dist\win-unpacked\Ginix Admin Dashboard.exe"

# Check if the executable exists
if (Test-Path $executablePath) {
    Write-Host "Launching executable: $executablePath" -ForegroundColor Green
    Write-Host "Debug logs will appear in the console..." -ForegroundColor Yellow
    
    # Run the executable with additional logging
    & $executablePath "--enable-logging" "--verbose" "--trace-warnings"
} else {
    Write-Host "ERROR: Executable not found at: $executablePath" -ForegroundColor Red
    Write-Host "Please ensure the app was built correctly with 'npm run electron:build'" -ForegroundColor Yellow
}