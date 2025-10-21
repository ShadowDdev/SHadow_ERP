@echo off
REM Extract and display SQL fix script for Supabase authentication

echo ==================================================
echo Ginix Admin Dashboard - Supabase Auth Fix Utility
echo ==================================================
echo.
echo This utility will help you fix the "Database error saving new user" issue
echo by providing the SQL script you need to run in your Supabase SQL Editor.
echo.
echo [Press any key to continue or Ctrl+C to cancel]
pause > nul

echo.
echo Extracting SQL script and opening in browser...
powershell -ExecutionPolicy Bypass -File extract-sql-fix.ps1

echo.
echo ==================================================
echo After running the SQL script in your Supabase dashboard:
echo 1. Return to your application
echo 2. Try signing up again with your email
echo 3. The authentication error should be resolved
echo ==================================================