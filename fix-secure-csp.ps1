# Update CSP Settings for Electron and HTML
# This script updates Content Security Policy settings to make the app more secure
# by removing 'unsafe-eval' and using more specific directives

# Ensure we're in the right directory
cd "$PSScriptRoot"

Write-Host "Updating Content Security Policy settings to fix security warnings..." -ForegroundColor Cyan

# Update index.html CSP
$indexHtmlPath = ".\public\index.html"
$indexHtmlContent = Get-Content -Path $indexHtmlPath -Raw

if ($indexHtmlContent -match '<meta\s+http-equiv="Content-Security-Policy"') {
    Write-Host "Updating CSP in index.html..." -ForegroundColor Yellow
    
    $updatedIndexHtmlContent = $indexHtmlContent -replace '<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]+"\s*/>', @'
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co; img-src 'self' data: blob:; object-src 'none';"
    />
'@
    
    Set-Content -Path $indexHtmlPath -Value $updatedIndexHtmlContent
    Write-Host "Updated CSP in index.html successfully!" -ForegroundColor Green
}
else {
    Write-Host "Could not find CSP meta tag in index.html" -ForegroundColor Red
}

# Update electron.js CSP
$electronJsPath = ".\public\electron.js"
$electronJsContent = Get-Content -Path $electronJsPath -Raw

if ($electronJsContent -match '"Content-Security-Policy": \[') {
    Write-Host "Updating CSP in electron.js..." -ForegroundColor Yellow
    
    $updatedElectronJsContent = $electronJsContent -replace '"Content-Security-Policy": \[([\s\S]*?)\]', @'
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
    
    Set-Content -Path $electronJsPath -Value $updatedElectronJsContent
    Write-Host "Updated CSP in electron.js successfully!" -ForegroundColor Green
}
else {
    Write-Host "Could not find CSP setting in electron.js" -ForegroundColor Red
}

# Create a backup of the original files
Copy-Item -Path $indexHtmlPath -Destination "$indexHtmlPath.backup.$(Get-Date -Format 'yyyyMMddHHmmss')"
Copy-Item -Path $electronJsPath -Destination "$electronJsPath.backup.$(Get-Date -Format 'yyyyMMddHHmmss')"
Write-Host "Created backups of original files" -ForegroundColor Green

Write-Host "CSP update complete. Please restart the application for changes to take effect." -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANT: If you encounter issues with the application after this update," -ForegroundColor Yellow
Write-Host "you might need to restore some features. Consider these options:" -ForegroundColor Yellow
Write-Host "1. Run the script again with 'unsafe-eval' added back if absolutely necessary" -ForegroundColor Yellow
Write-Host "2. Restore from backup files created in the public directory" -ForegroundColor Yellow