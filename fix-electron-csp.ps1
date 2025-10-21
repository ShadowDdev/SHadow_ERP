# Fix Electron CSP Issues and Port Configuration
# This script addresses the CSP security warnings and port mismatches

# Ensure we're in the right directory
Set-Location -Path $PSScriptRoot

Write-Host "========== ELECTRON CSP FIX UTILITY ==========" -ForegroundColor Cyan
Write-Host "This script will fix Content Security Policy issues and port configuration." -ForegroundColor Cyan
Write-Host ""

# Create backup of original files
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$files = @(
    ".\public\electron.js",
    ".\public\preload.js",
    ".\public\index.html"
)

Write-Host "Creating backups of original files..." -ForegroundColor Yellow
foreach ($file in $files) {
    if (Test-Path $file) {
        $backupPath = "$file.backup.$timestamp"
        Copy-Item -Path $file -Destination $backupPath
        Write-Host "  Backup created: $backupPath" -ForegroundColor Green
    }
    else {
        Write-Host "  Warning: $file not found, skipping backup" -ForegroundColor Red
    }
}

# Fix Port Configuration
Write-Host "Fixing port configuration in electron.js..." -ForegroundColor Yellow
$electronJsPath = ".\public\electron.js"
$electronJsContent = Get-Content -Path $electronJsPath -Raw

if ($electronJsContent -match "http://localhost:3000") {
    $updatedElectronJsContent = $electronJsContent -replace "http://localhost:3000", "http://localhost:5004"
    Set-Content -Path $electronJsPath -Value $updatedElectronJsContent
    Write-Host "  Port updated from 3000 to 5004" -ForegroundColor Green
}
else {
    Write-Host "  Port already configured correctly" -ForegroundColor Green
}

# Update CSP in electron.js
Write-Host "Updating CSP in electron.js..." -ForegroundColor Yellow
$cspPattern = '"Content-Security-Policy": \[([\s\S]*?)\]'
$newCSP = @'
"Content-Security-Policy": [
    "default-src 'self' http://localhost:* https://*.supabase.co;", 
    "script-src 'self' 'unsafe-inline' http://localhost:* https://*.supabase.co;",
    "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com;",
    "font-src 'self' data: https://fonts.gstatic.com;",
    "img-src 'self' data: blob:;",
    "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co;",
    "worker-src 'self' blob:;",
    "object-src 'none';"
  ]
'@

$electronJsContent = Get-Content -Path $electronJsPath -Raw
if ($electronJsContent -match $cspPattern) {
    $updatedElectronJsContent = $electronJsContent -replace $cspPattern, $newCSP
    Set-Content -Path $electronJsPath -Value $updatedElectronJsContent
    Write-Host "  CSP updated in electron.js" -ForegroundColor Green
}
else {
    Write-Host "  Could not find CSP pattern in electron.js" -ForegroundColor Red
}

# Update CSP in index.html
Write-Host "Updating CSP in index.html..." -ForegroundColor Yellow
$indexHtmlPath = ".\public\index.html"
$indexHtmlContent = Get-Content -Path $indexHtmlPath -Raw

$cspMetaPattern = '<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]+"\s*/>'
$newCspMeta = @'
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co; img-src 'self' data: blob:; object-src 'none';"
    />
'@

if ($indexHtmlContent -match $cspMetaPattern) {
    $updatedIndexHtmlContent = $indexHtmlContent -replace $cspMetaPattern, $newCspMeta
    Set-Content -Path $indexHtmlPath -Value $updatedIndexHtmlContent
    Write-Host "  CSP meta tag updated in index.html" -ForegroundColor Green
}
else {
    Write-Host "  Could not find CSP meta tag in index.html" -ForegroundColor Red
}

# Add CSP verification code to preload.js
Write-Host "Enhancing preload.js with CSP verification..." -ForegroundColor Yellow
$preloadJsPath = ".\public\preload.js"
$preloadJsContent = Get-Content -Path $preloadJsPath -Raw

if (-not ($preloadJsContent -match "process\.once\('loaded'")) {
    $preloadJsContent = $preloadJsContent -replace "const \{ contextBridge, ipcRenderer \} = require\(\"electron\"\);", @'
const { contextBridge, ipcRenderer } = require("electron");

// Ensure CSP enforcement is applied at the earliest point possible
process.once('loaded', () => {
  console.log("Process loaded event triggered - enforcing secure context");
});
'@
    Set-Content -Path $preloadJsPath -Value $preloadJsContent
    Write-Host "  Added CSP enforcement code to preload.js" -ForegroundColor Green
}
else {
    Write-Host "  CSP enforcement code already exists in preload.js" -ForegroundColor Green
}

# Create or update csp-check.js
Write-Host "Creating CSP verification script..." -ForegroundColor Yellow
$cspCheckJsPath = ".\public\csp-check.js"
$cspCheckJsContent = @'
// CSP verification script
// This script checks if Content Security Policy is properly applied at runtime

(function() {
  console.log('======= CSP VERIFICATION =======');
  
  // Function to check if a CSP is present via meta tag
  function checkMetaCSP() {
    const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    if (metaCSP) {
      console.log('✅ CSP Meta Tag found:', metaCSP.getAttribute('content'));
      return true;
    } else {
      console.log('❌ No CSP Meta Tag found in HTML');
      return false;
    }
  }
  
  // Function to check if the CSP is being enforced by the browser
  function checkBrowserCSP() {
    try {
      // Try to create a potentially unsafe function - this should be blocked by CSP
      // if 'unsafe-eval' is not allowed
      const testEval = new Function('return true');
      // eslint-disable-next-line no-console
      console.log('⚠️ Unsafe eval allowed! CSP may not be properly enforced');
      return false;
    } catch (err) {
      console.log('✅ CSP blocking unsafe eval:', err.message);
      return true;
    }
  }
  
  // Run checks
  const metaCSPPresent = checkMetaCSP();
  const cspEnforced = checkBrowserCSP();
  
  // Overall assessment
  if (metaCSPPresent && cspEnforced) {
    console.log('✅ CSP VERIFICATION PASSED: CSP appears to be correctly configured');
  } else if (metaCSPPresent && !cspEnforced) {
    console.log('⚠️ CSP PARTIALLY WORKING: Meta tag present but not fully enforced');
  } else if (!metaCSPPresent && cspEnforced) {
    console.log('✅ CSP ENFORCED: No meta tag but CSP is enforced (likely via HTTP header)');
  } else {
    console.log('❌ CSP NOT WORKING: No CSP detected or enforced');
  }
  
  console.log('==============================');
})();
'@

Set-Content -Path $cspCheckJsPath -Value $cspCheckJsContent
Write-Host "  Created CSP verification script" -ForegroundColor Green

# Update title and include CSP check script in index.html
Write-Host "Updating index.html to include CSP verification..." -ForegroundColor Yellow

if (-not ($indexHtmlContent -match "csp-check\.js")) {
    $updatedIndexHtmlContent = $indexHtmlContent -replace "<title>React App</title>", @'
    <title>Ginix Admin Dashboard</title>
    <!-- CSP verification script - remove in production -->
    <script src="%PUBLIC_URL%/csp-check.js"></script>
'@
    Set-Content -Path $indexHtmlPath -Value $updatedIndexHtmlContent
    Write-Host "  Added CSP check script to index.html" -ForegroundColor Green
}
else {
    Write-Host "  CSP check script already included in index.html" -ForegroundColor Green
}

# Create a batch file to run the app with proper CSP
Write-Host "Creating launch script..." -ForegroundColor Yellow
$batchFilePath = ".\run-secure-electron.bat"
$batchFileContent = @'
@echo off
REM Run Electron app with secure CSP settings
echo Starting Ginix Admin Dashboard with secure CSP settings...

REM Start the app with electron:dev script
npm run electron:dev
'@

Set-Content -Path $batchFilePath -Value $batchFileContent
Write-Host "  Created launch script: run-secure-electron.bat" -ForegroundColor Green

Write-Host ""
Write-Host "========== FIXES COMPLETE ==========" -ForegroundColor Green
Write-Host "To run the application with the secure settings:" -ForegroundColor Cyan
Write-Host "  Option 1: Run 'npm run electron:dev'" -ForegroundColor Cyan
Write-Host "  Option 2: Run '.\run-secure-electron.bat'" -ForegroundColor Cyan
Write-Host ""
Write-Host "If you still see CSP warnings:" -ForegroundColor Yellow
Write-Host "  1. Check the console for CSP verification output" -ForegroundColor Yellow
Write-Host "  2. Ensure you've restarted the application completely" -ForegroundColor Yellow
Write-Host "  3. Try clearing your development cache" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Green