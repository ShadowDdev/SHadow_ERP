# Fix Electron path issues in production build
Write-Host "Fixing Electron path issues in production build..." -ForegroundColor Cyan

# Create backups of original files
$electronJsPath = Join-Path $PSScriptRoot "public\electron.js"
$electronJsBackupPath = Join-Path $PSScriptRoot "public\electron.js.backup"

if (Test-Path $electronJsPath) {
    Write-Host "Creating backup of electron.js..." -ForegroundColor Yellow
    Copy-Item -Path $electronJsPath -Destination $electronJsBackupPath -Force
    Write-Host "Backup created at $electronJsBackupPath" -ForegroundColor Green

    # Read and modify electron.js
    $electronJsContent = Get-Content -Path $electronJsPath -Raw
    
    # Update the path resolution for production mode
    $updatedContent = $electronJsContent -replace 'pathname: path\.join\(__dirname, "\.\./build/index\.html"\)', 'pathname: path.join(__dirname, "../build/index.html")'
    
    # Optional: Add logging to help diagnose the path issues
    $loggingAddition = @"
  // Additional logging for production mode
  if (!isDev) {
    console.log("Running in production mode");
    console.log("__dirname:", __dirname);
    console.log("Looking for index.html at:", path.join(__dirname, "../build/index.html"));
    const indexPath = path.join(__dirname, "../build/index.html");
    console.log("File exists:", fs.existsSync(indexPath) ? "Yes" : "No");
    
    // List files in build directory
    try {
      const buildDir = path.join(__dirname, "../build");
      console.log("Build directory:", buildDir);
      if (fs.existsSync(buildDir)) {
        console.log("Build directory exists, listing files:");
        fs.readdirSync(buildDir).forEach(file => {
          console.log(" - " + file);
        });
      } else {
        console.log("Build directory does not exist");
      }
    } catch (err) {
      console.error("Error listing build directory:", err);
    }
  }
"@
    
    # Insert the logging code before the loadURL call
    $updatedContent = $updatedContent -replace 'console\.log\("Loading URL:", startUrl\);', "console.log(`"Loading URL:`", startUrl);`n$loggingAddition"
    
    # Write the updated content back to the file
    Set-Content -Path $electronJsPath -Value $updatedContent
    Write-Host "Updated electron.js with enhanced path resolution and logging" -ForegroundColor Green
} else {
    Write-Host "electron.js not found at $electronJsPath" -ForegroundColor Red
}

Write-Host "`nFix complete. Please rebuild the application with 'npm run electron:build'" -ForegroundColor Cyan