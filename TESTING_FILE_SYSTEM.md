# How to Test File System Functionality in Ginix Admin Dashboard

## Background
This document provides steps to test the file system functionality in the Electron version of Ginix Admin Dashboard. We've implemented both standard and fallback methods to ensure reliable operation.

## Available File System Methods
- **File Dialog Operations**: Open and save dialogs
- **File Reading/Writing**: Read and write files to the local file system
- **Location Opening**: Open file locations in Windows Explorer

## Testing Methods

### Method 1: Use the File System Test Page
1. Launch the Electron app with `npm run electron:dev`
2. Navigate to **File System Test** in the sidebar menu
3. Click **Save & Open Location** button:
   - This will open a save dialog
   - Choose a location to save a test file
   - After saving, it will automatically try to open the file location
   - Check the console for detailed logs

4. Click **Open & Read File** button:
   - This will open a file selection dialog
   - Select a text file to read
   - The content will be displayed in an alert box

### Method 2: Test in the Serial Number Generator
1. Navigate to the **Serial Number** section
2. Generate a QR code for a serial number
3. Click **Save QR Code** button:
   - Choose a location to save the file
   - The file location should automatically open in Explorer

4. Generate multiple QR codes and click **Download All QR Codes**:
   - This will create a ZIP file with all QR codes
   - Choose a location to save the ZIP file
   - The file location should automatically open in Explorer

## Troubleshooting
If file locations don't open automatically, check:
1. Console logs to see which method was attempted
2. Whether both `openContainingFolder` and `openInExplorer` are available in the console
3. Windows Explorer permissions

## Additional Notes
- This implementation includes fallback mechanisms to ensure files can be opened even if the primary method fails
- The code will try multiple methods in sequence (openContainingFolder → openInExplorer) before giving up
- Check browser console for detailed logs of the operations and any errors