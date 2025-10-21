# Diagnostic script for Electron build
Write-Host "Diagnosing Electron Build Issues" -ForegroundColor Cyan

$buildDir = Join-Path $PSScriptRoot "build"
$distDir = Join-Path $PSScriptRoot "dist"
$winUnpackedDir = Join-Path $distDir "win-unpacked"
$resourcesDir = Join-Path $winUnpackedDir "resources"
$appDir = Join-Path $resourcesDir "app"

# Check if build directory exists
Write-Host "`nChecking build directory..." -ForegroundColor Yellow
if (Test-Path $buildDir) {
    Write-Host "✓ Build directory found at: $buildDir" -ForegroundColor Green
    Write-Host "  Files in build directory:"
    Get-ChildItem $buildDir -File | ForEach-Object {
        Write-Host "  - $($_.Name)" -ForegroundColor Gray
    }
} else {
    Write-Host "✗ Build directory not found at: $buildDir" -ForegroundColor Red
}

# Check if the packaged app exists
Write-Host "`nChecking packaged application..." -ForegroundColor Yellow
if (Test-Path $winUnpackedDir) {
    Write-Host "✓ Packaged app found at: $winUnpackedDir" -ForegroundColor Green
    Write-Host "  Main files:"
    Get-ChildItem $winUnpackedDir -File | ForEach-Object {
        Write-Host "  - $($_.Name)" -ForegroundColor Gray
    }
} else {
    Write-Host "✗ Packaged app not found at: $winUnpackedDir" -ForegroundColor Red
}

# Check app resources
Write-Host "`nChecking app resources..." -ForegroundColor Yellow
if (Test-Path $appDir) {
    Write-Host "✓ App resources found at: $appDir" -ForegroundColor Green
    
    # Check if the build files are correctly included
    $indexHtmlPath = Join-Path $appDir "build\index.html"
    if (Test-Path $indexHtmlPath) {
        Write-Host "✓ index.html found at: $indexHtmlPath" -ForegroundColor Green
    } else {
        Write-Host "✗ index.html not found at: $indexHtmlPath" -ForegroundColor Red
        
        # Try to find where it might be
        Write-Host "  Searching for index.html in app resources..." -ForegroundColor Yellow
        $indexFiles = Get-ChildItem -Path $appDir -Recurse -Filter "index.html" -File
        if ($indexFiles.Count -gt 0) {
            Write-Host "  Found index.html at alternative locations:" -ForegroundColor Green
            $indexFiles | ForEach-Object {
                Write-Host "  - $($_.FullName)" -ForegroundColor Gray
            }
        } else {
            Write-Host "  No index.html found in app resources." -ForegroundColor Red
        }
    }
    
    # Check for JS and CSS files
    $jsFiles = Get-ChildItem -Path $appDir -Recurse -Filter "*.js" -File | Where-Object { $_.FullName -like "*build\static\js\*" }
    $cssFiles = Get-ChildItem -Path $appDir -Recurse -Filter "*.css" -File | Where-Object { $_.FullName -like "*build\static\css\*" }
    
    if ($jsFiles.Count -gt 0) {
        Write-Host "✓ Found $(($jsFiles | Measure-Object).Count) JS files in build/static/js" -ForegroundColor Green
    } else {
        Write-Host "✗ No JS files found in build/static/js" -ForegroundColor Red
    }
    
    if ($cssFiles.Count -gt 0) {
        Write-Host "✓ Found $(($cssFiles | Measure-Object).Count) CSS files in build/static/css" -ForegroundColor Green
    } else {
        Write-Host "✗ No CSS files found in build/static/css" -ForegroundColor Red
    }
    
} else {
    Write-Host "✗ App resources not found at: $appDir" -ForegroundColor Red
}

# Check electron.js and preload.js
Write-Host "`nChecking Electron main process files..." -ForegroundColor Yellow
$electronJsPath = Join-Path $appDir "public\electron.js"
$preloadJsPath = Join-Path $appDir "public\preload.js"

if (Test-Path $electronJsPath) {
    Write-Host "✓ electron.js found at: $electronJsPath" -ForegroundColor Green
} else {
    Write-Host "✗ electron.js not found at: $electronJsPath" -ForegroundColor Red
    
    # Try to find it elsewhere
    $electronJsFiles = Get-ChildItem -Path $appDir -Recurse -Filter "electron.js" -File
    if ($electronJsFiles.Count -gt 0) {
        Write-Host "  Found electron.js at alternative locations:" -ForegroundColor Green
        $electronJsFiles | ForEach-Object {
            Write-Host "  - $($_.FullName)" -ForegroundColor Gray
        }
    } else {
        Write-Host "  No electron.js found in app resources." -ForegroundColor Red
    }
}

if (Test-Path $preloadJsPath) {
    Write-Host "✓ preload.js found at: $preloadJsPath" -ForegroundColor Green
} else {
    Write-Host "✗ preload.js not found at: $preloadJsPath" -ForegroundColor Red
    
    # Try to find it elsewhere
    $preloadJsFiles = Get-ChildItem -Path $appDir -Recurse -Filter "preload.js" -File
    if ($preloadJsFiles.Count -gt 0) {
        Write-Host "  Found preload.js at alternative locations:" -ForegroundColor Green
        $preloadJsFiles | ForEach-Object {
            Write-Host "  - $($_.FullName)" -ForegroundColor Gray
        }
    } else {
        Write-Host "  No preload.js found in app resources." -ForegroundColor Red
    }
}

# Final summary
Write-Host "`nDiagnostic Summary" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan

Write-Host @"
If you see a blank/white screen in your packaged app, check:
1. That the build directory is properly included in the packaged app
2. That electron.js is correctly referencing the build/index.html file
3. That all required files (JS/CSS) are included in the packaged app
4. Try temporarily disabling Content Security Policy to see if that's causing the issue
"@ -ForegroundColor Yellow

Write-Host "`nSuggested fixes:" -ForegroundColor Cyan
Write-Host "1. Ensure 'build' is correctly included in the 'files' section of package.json" -ForegroundColor White
Write-Host "2. Modify electron.js to use the correct path for index.html in production mode" -ForegroundColor White
Write-Host "3. Try running with --no-sandbox flag for testing" -ForegroundColor White
Write-Host "4. Run with ELECTRON_ENABLE_LOGGING=true environment variable for more verbose logs" -ForegroundColor White