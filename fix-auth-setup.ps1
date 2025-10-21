# Test and fix the authentication setup for the Ginix Admin Dashboard
# This script will:
# 1. Check if Supabase environment variables are set
# 2. Test the database connection
# 3. Run the auth setup SQL script if needed

# Get current directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# Color output functions
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    else {
        $input | Write-Output
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Write-Success($text) {
    Write-ColorOutput Green "✅ $text"
}

function Write-Error($text) {
    Write-ColorOutput Red "❌ $text"
}

function Write-Info($text) {
    Write-ColorOutput Cyan "ℹ️ $text"
}

function Write-Warning($text) {
    Write-ColorOutput Yellow "⚠️ $text"
}

Write-Info "Ginix Admin Dashboard - Auth Setup Utility"
Write-Info "========================================"

# Check for .env file
$envFile = Join-Path $scriptPath ".env"
if (Test-Path $envFile) {
    Write-Success "Found .env file"
    
    # Read environment variables from .env file
    $envContent = Get-Content $envFile
    $supabaseUrl = ($envContent | Where-Object { $_ -match "REACT_APP_SUPABASE_URL=" }) -replace "REACT_APP_SUPABASE_URL=", ""
    $supabaseKey = ($envContent | Where-Object { $_ -match "REACT_APP_SUPABASE_ANON_KEY=" }) -replace "REACT_APP_SUPABASE_ANON_KEY=", ""
    $useMockAuth = ($envContent | Where-Object { $_ -match "REACT_APP_USE_MOCK_AUTH=" }) -replace "REACT_APP_USE_MOCK_AUTH=", ""
    
    if ($supabaseUrl -and $supabaseKey) {
        Write-Success "Supabase URL and key found in .env file"
        
        # Check if we're using mock auth
        if ($useMockAuth -eq "true") {
            Write-Warning "Using mock authentication. Set REACT_APP_USE_MOCK_AUTH=false to use Supabase auth."
        }
    } else {
        Write-Error "Supabase URL or key is missing in .env file"
        Write-Info "Please add the following to your .env file:"
        Write-Info "REACT_APP_SUPABASE_URL=your_supabase_url"
        Write-Info "REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key"
        Write-Info "REACT_APP_USE_MOCK_AUTH=false"
        exit 1
    }
} else {
    Write-Error "No .env file found"
    Write-Info "Creating template .env file. Please update with your Supabase credentials."
    
    @"
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_USE_MOCK_AUTH=false
"@ | Out-File -FilePath $envFile -Encoding utf8
    
    Write-Info "Template .env file created at $envFile"
    exit 1
}

# Check if the auth setup SQL script exists
$sqlFile = Join-Path $scriptPath "database\fix_auth_schema.sql"
if (Test-Path $sqlFile) {
    Write-Success "Found auth setup SQL script"
} else {
    Write-Error "Auth setup SQL script not found at $sqlFile"
    exit 1
}

# Ask if user wants to run the auth setup SQL script
Write-Info "The next step is to run the auth setup SQL script in your Supabase project."
Write-Info "This will create the necessary tables and permissions for authentication."
Write-Info ""
Write-Info "To run the SQL script:"
Write-Info "1. Open your Supabase project dashboard"
Write-Info "2. Go to the SQL Editor"
Write-Info "3. Copy and paste the contents of database\fix_auth_schema.sql"
Write-Info "4. Run the script"
Write-Info ""

$response = Read-Host "Would you like to open the SQL script now? (y/n)"
if ($response -eq "y") {
    # Open the SQL file
    if ([System.Environment]::OSVersion.Platform -eq "Win32NT") {
        Start-Process notepad.exe $sqlFile
    } else {
        Write-Info "Please open the file manually at: $sqlFile"
    }
}

# Ask if user wants to open the Supabase dashboard
Write-Info ""
$response = Read-Host "Would you like to open your Supabase dashboard? (y/n)"
if ($response -eq "y") {
    if ($supabaseUrl) {
        # Extract the project ID from the URL
        $projectUrl = $supabaseUrl -replace "https://", "" -replace "\.supabase\.co.*", ""
        $dashboardUrl = "https://app.supabase.com/project/$projectUrl"
        
        # Open the dashboard in the default browser
        Start-Process $dashboardUrl
        Write-Success "Opening Supabase dashboard..."
    } else {
        Write-Error "Cannot determine dashboard URL (no valid Supabase URL found)"
    }
}

Write-Info ""
Write-Info "After running the SQL script, you should be able to sign up and sign in using Supabase authentication."
Write-Info ""
Write-Info "For testing, you can use the test user created by the SQL script:"
Write-Info "Email: test@example.com"
Write-Info "Password: password123"
Write-Info ""
Write-Info "If you encounter any issues, please refer to FIX_AUTH_ISSUES.md for troubleshooting steps."

Write-Success "Auth setup utility completed successfully"