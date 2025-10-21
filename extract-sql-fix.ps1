# Extract and Open SQL Fix Script
# This script extracts the SQL from the fix_auth_schema.sql file and opens it in your default browser

# Ensure we're in the right directory
Set-Location -Path $PSScriptRoot

Write-Host "========== SUPABASE AUTH FIX UTILITY ==========" -ForegroundColor Cyan
Write-Host "This script will help you fix the 'Database error saving new user' issue." -ForegroundColor Cyan
Write-Host ""

# Check if the SQL file exists
$sqlFilePath = ".\database\fix_auth_schema.sql"
if (-not (Test-Path $sqlFilePath)) {
    Write-Host "Error: SQL fix script not found at $sqlFilePath" -ForegroundColor Red
    exit 1
}

# Read the SQL content
$sqlContent = Get-Content -Path $sqlFilePath -Raw
Write-Host "SQL script loaded successfully!" -ForegroundColor Green

# Extract Supabase URL from .env file
$envFilePath = ".\.env"
$supabaseUrl = ""
if (Test-Path $envFilePath) {
    $envContent = Get-Content -Path $envFilePath
    foreach ($line in $envContent) {
        if ($line -match "REACT_APP_SUPABASE_URL=(.*)") {
            $supabaseUrl = $matches[1]
            break
        }
    }
}

# Create a temporary HTML file with the SQL content
$tempHtmlPath = ".\supabase_fix_sql.html"
$htmlContent = @"
<!DOCTYPE html>
<html>
<head>
    <title>Supabase Auth Fix SQL</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 20px;
            max-width: 1200px;
            margin: 0 auto;
        }
        h1 {
            color: #3ECF8E;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
        }
        pre {
            background-color: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            overflow: auto;
            white-space: pre-wrap;
        }
        .instructions {
            background-color: #f0f9ff;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #3ECF8E;
            margin-bottom: 20px;
        }
        .button {
            display: inline-block;
            background-color: #3ECF8E;
            color: white;
            padding: 10px 20px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin-top: 20px;
        }
        .warning {
            background-color: #fff5f5;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #e53e3e;
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <h1>Supabase Authentication Fix</h1>
    
    <div class="instructions">
        <h2>Instructions:</h2>
        <ol>
            <li>Copy the entire SQL script below</li>
            <li>Go to your <a href="https://app.supabase.com" target="_blank">Supabase dashboard</a></li>
            <li>Select your project</li>
            <li>Click on "SQL Editor" in the left sidebar</li>
            <li>Paste the SQL script into the editor</li>
            <li>Click "Run" to execute the script</li>
            <li>After running the script, test the authentication again in your app</li>
        </ol>
        
        <a href="https://app.supabase.com" class="button" target="_blank">Open Supabase Dashboard</a>
        $( if (-not [string]::IsNullOrEmpty($supabaseUrl)) {
            $projectId = $supabaseUrl -replace "https://", "" -replace "\.supabase\.co.*", ""
            "<a href='https://app.supabase.com/project/$projectId/sql' class='button' style='margin-left: 10px;' target='_blank'>Go to SQL Editor</a>"
        })
    </div>
    
    <div class="warning">
        <h3>⚠️ Important Note</h3>
        <p>This SQL script will modify your database schema. Make sure you understand what it does before running it. It's always good practice to have a backup of your database.</p>
    </div>

    <h2>SQL Fix Script:</h2>
    <pre>$([System.Web.HttpUtility]::HtmlEncode($sqlContent))</pre>
</body>
</html>
"@

# Load System.Web for HTML encoding
Add-Type -AssemblyName System.Web

Set-Content -Path $tempHtmlPath -Value $htmlContent
Write-Host "Created HTML file with SQL fix script at $tempHtmlPath" -ForegroundColor Green

# Open the HTML file in the default browser
Write-Host "Opening SQL fix script in your browser..." -ForegroundColor Yellow
Start-Process $tempHtmlPath

Write-Host ""
Write-Host "After running the SQL script in your Supabase SQL Editor:" -ForegroundColor Cyan
Write-Host "1. Come back to your app and try the signup process again" -ForegroundColor Cyan
Write-Host "2. If you want to verify the fix worked, run: node check-supabase-auth.js" -ForegroundColor Cyan
Write-Host ""
Write-Host "See FIX_SUPABASE_DB_ERROR.md for detailed troubleshooting instructions." -ForegroundColor Cyan