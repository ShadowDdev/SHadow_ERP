# Update CSP Settings for Electron and HTML
# This script updates Content Security Policy settings in both electron.js and index.html

# Ensure we're in the right directory
cd "$PSScriptRoot"

Write-Host "Updating Content Security Policy settings for Supabase integration..." -ForegroundColor Cyan

# Update index.html CSP
$indexHtmlPath = ".\public\index.html"
$indexHtmlContent = Get-Content -Path $indexHtmlPath -Raw

if ($indexHtmlContent -match '<meta\s+http-equiv="Content-Security-Policy"') {
    Write-Host "Updating CSP in index.html..." -ForegroundColor Yellow
    
    $updatedIndexHtmlContent = $indexHtmlContent -replace '<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]+"\s*/>', @'
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co; img-src 'self' data: blob:;"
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

if ($electronJsContent -match '"Content-Security-Policy"') {
    Write-Host "Updating CSP in electron.js..." -ForegroundColor Yellow
    
    $updatedElectronJsContent = $electronJsContent -replace '"Content-Security-Policy": \[([\s\S]*?)\]', @'
"Content-Security-Policy": [
          "default-src 'self' http://localhost:* https://*.slant.co https://*.gstatic.com https://*.supabase.co;", 
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* https://*.supabase.co;",
          "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com https://*.slant.co https://*.gstatic.com;",
          "font-src 'self' data: https://fonts.gstatic.com https://*.slant.co https://www.slant.co https://*.googleapis.com *;",
          "img-src 'self' data: blob: https://*.slant.co;",
          "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co;",
          "worker-src 'self' blob:;"
        ]
'@
    
    Set-Content -Path $electronJsPath -Value $updatedElectronJsContent
    Write-Host "Updated CSP in electron.js successfully!" -ForegroundColor Green
}
else {
    Write-Host "Could not find CSP setting in electron.js" -ForegroundColor Red
}

Write-Host "CSP update complete. Please restart the application for changes to take effect." -ForegroundColor Cyan