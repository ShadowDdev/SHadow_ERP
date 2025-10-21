# Fixing Electron Content Security Policy Issues

## Problem

You're seeing the following warning in your Electron application:

```
Electron Security Warning (Insecure Content-Security-Policy)
This renderer process has either no Content Security Policy set or a policy with "unsafe-eval" enabled.
This exposes users of this app to unnecessary security risks.
```

## Understanding the Issue

The warning occurs because:

1. Your Electron app has a Content Security Policy that includes `'unsafe-eval'` or is missing entirely
2. This creates security risks, as it allows potentially dangerous code execution
3. There are multiple places where CSP might be defined, and they need to be properly synchronized

## Quick Fix

Run the provided batch file to automatically fix all CSP issues:

```
.\fix-electron-security.bat
```

This will:
1. Create backups of your original files
2. Fix the CSP configuration in all necessary files
3. Correct the port mismatch (from 3000 to 5004)
4. Add verification scripts to help diagnose CSP issues
5. Restart your application with the secure settings

## Manual Fix Steps

If you prefer to fix things manually, follow these steps:

### 1. Update electron.js

In `public/electron.js`, replace the CSP configuration:

```javascript
mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
  callback({
    responseHeaders: {
      ...details.responseHeaders,
      "Content-Security-Policy": [
        "default-src 'self' http://localhost:* https://*.supabase.co;", 
        "script-src 'self' 'unsafe-inline' http://localhost:* https://*.supabase.co;",
        "style-src 'self' 'unsafe-inline' http://localhost:* https://fonts.googleapis.com;",
        "font-src 'self' data: https://fonts.gstatic.com;",
        "img-src 'self' data: blob:;",
        "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co;",
        "worker-src 'self' blob:;",
        "object-src 'none';"
      ].join(" ")
    }
  });
});
```

Note: Remove `'unsafe-eval'` from the script-src directive.

### 2. Update index.html

In `public/index.html`, update the meta tag:

```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co; img-src 'self' data: blob:; object-src 'none';"
/>
```

### 3. Fix Port Configuration

In `public/electron.js`, update the port from 3000 to 5004:

```javascript
const startUrl = isDev
  ? "http://localhost:5004"  // Changed from 3000 to 5004
  : url.format({
      pathname: path.join(__dirname, "index.html"),
      protocol: "file:",
      slashes: true,
    });
```

### 4. Add CSP Verification

Add the `csp-check.js` script to verify your CSP is working properly.

## Verifying the Fix

After applying the fixes:

1. Restart your Electron application completely
2. Check the console for CSP verification messages
3. Verify that the warning no longer appears

## Common Issues

If you still see CSP warnings:

1. **Multiple BrowserWindows**: Ensure all BrowserWindow instances have the CSP applied
2. **Cached Content**: Clear your development cache
3. **Runtime CSP Changes**: Some libraries might be modifying the CSP at runtime
4. **Inconsistent Implementation**: Make sure CSP is applied in both development and production modes

## Advanced Solutions

For persistent CSP issues:

1. **Use CSP Nonces**: Generate and use nonces for script execution
2. **CSP Reporting**: Enable CSP reporting to see violation details
3. **Electron Forge/Webpack**: If using these tools, configure CSP in their settings
4. **Alternative Libraries**: Consider replacing libraries that require unsafe-eval with safer alternatives

## Additional Security Resources

- [Electron Security Documentation](https://www.electronjs.org/docs/latest/tutorial/security)
- [Content Security Policy (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/)