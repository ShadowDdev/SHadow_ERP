Write-Host "Electron Application Diagnostics" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js Version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js is not installed or not in PATH" -ForegroundColor Red
}

# Check npm version
try {
    $npmVersion = npm --version
    Write-Host "NPM Version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "NPM is not installed or not in PATH" -ForegroundColor Red
}

# Check electron version in package.json
try {
    $packageJson = Get-Content -Raw -Path "package.json" | ConvertFrom-Json
    $electronVersion = $packageJson.devDependencies.electron
    Write-Host "Electron Version in package.json: $electronVersion" -ForegroundColor Green
} catch {
    Write-Host "Could not read electron version from package.json" -ForegroundColor Red
}

# Check if electron.js exists
Write-Host "`nChecking Electron Files:" -ForegroundColor Cyan
if (Test-Path "public\electron.js") {
    Write-Host "public\electron.js: EXISTS" -ForegroundColor Green
    
    # Check CSP settings in electron.js
    $electronJsContent = Get-Content -Raw "public\electron.js"
    if ($electronJsContent -match "'unsafe-inline'") {
        Write-Host "  - 'unsafe-inline' directive: FOUND" -ForegroundColor Green
    } else {
        Write-Host "  - 'unsafe-inline' directive: NOT FOUND" -ForegroundColor Red
    }
    
    # Check if join(' ') is used for CSP
    if ($electronJsContent -match "join\(' '\)") {
        Write-Host "  - CSP Array join(): FOUND" -ForegroundColor Green
    } else {
        Write-Host "  - CSP Array join(): NOT FOUND" -ForegroundColor Yellow
        Write-Host "    Recommendation: Use .join(' ') to combine CSP directives" -ForegroundColor Yellow
    }
} else {
    Write-Host "public\electron.js: MISSING" -ForegroundColor Red
}

if (Test-Path "public\preload.js") {
    Write-Host "public\preload.js: EXISTS" -ForegroundColor Green
} else {
    Write-Host "public\preload.js: MISSING" -ForegroundColor Red
}

# Check for port conflicts
Write-Host "`nChecking Port 5004:" -ForegroundColor Cyan
try {
    $portCheck = netstat -ano | Select-String "5004"
    if ($portCheck) {
        Write-Host "Port 5004 is being used by:" -ForegroundColor Yellow
        Write-Host $portCheck
    } else {
        Write-Host "Port 5004: AVAILABLE" -ForegroundColor Green
    }
} catch {
    Write-Host "Could not check port status" -ForegroundColor Red
}

# Suggest fixes
Write-Host "`nRecommended Actions:" -ForegroundColor Cyan
Write-Host "1. Run '.\sync-electron-files.ps1' to update CSP settings" -ForegroundColor White
Write-Host "2. Make sure 'unsafe-inline' is included in style-src directive" -ForegroundColor White
Write-Host "3. Check that the CSP directives are joined with .join(' ')" -ForegroundColor White
Write-Host "4. If issues persist, try restarting your development server" -ForegroundColor White
Write-Host "5. Run 'npm run electron:dev' to start the application" -ForegroundColor White

Write-Host "`nDiagnostics completed" -ForegroundColor Cyan