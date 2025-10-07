# Build script for Ginix Admin Dashboard
Write-Host "Building Ginix Admin Dashboard executable..."

# Build React app
npm run build

# Build Electron app with installer
npx electron-builder --win nsis

Write-Host "Build complete!"