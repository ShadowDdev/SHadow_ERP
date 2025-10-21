# Electron Security Configuration Guide

This document provides information about security configuration for the Ginix Admin Dashboard Electron application, particularly related to Content Security Policy (CSP) issues.

## Content Security Policy Warning

You might see the following warning during development:

```
Electron Security Warning (Insecure Content-Security-Policy)
This renderer process has either no Content Security Policy set or a policy with "unsafe-eval" enabled.
This exposes users of this app to unnecessary security risks.
```

## Understanding the Issue

Content Security Policy (CSP) is a security mechanism that helps prevent cross-site scripting (XSS), clickjacking, and other code injection attacks. The warning appears because:

1. The application is using `unsafe-eval` in its CSP, which allows potentially dangerous dynamic code evaluation
2. This is considered a security risk and should be avoided when possible

## Solution

We've provided a script to fix this issue by updating the CSP configuration in both the HTML meta tag and Electron's webRequest handler:

```powershell
.\fix-secure-csp.ps1
```

This script removes the `unsafe-eval` directive and configures a more secure CSP that:
- Restricts script sources to only trusted origins
- Prevents loading objects (object-src 'none')
- Limits connection sources to only necessary endpoints
- Creates backups of original files before making changes

## What Changes Were Made?

1. **In `public/index.html`**:
   - Updated the CSP meta tag with secure directives
   - Added `object-src 'none'` to prevent object embedding attacks

2. **In `public/electron.js`**:
   - Removed `unsafe-eval` from script-src
   - Removed unnecessary external domain permissions
   - Added `object-src 'none'` directive

## Potential Issues After Updating CSP

Removing `unsafe-eval` may cause issues with:

1. **Libraries that use dynamic code evaluation**: Some libraries rely on `eval()` or `new Function()` constructs
2. **Just-in-time (JIT) compilation**: Some frameworks use JIT compilation techniques that require `unsafe-eval`
3. **Dynamic templates**: Template engines that dynamically compile templates might be affected

## If You Experience Problems

If your application stops working correctly after applying the secure CSP:

1. Check the console for specific CSP violation errors
2. Run the application with Chrome DevTools open to identify which specific resources are being blocked
3. Restore from the backup files created by the script (in the public directory)
4. Consider using one of these approaches:
   - Refactor the problematic code to avoid dynamic evaluation
   - Use a nonce-based CSP approach for specific scripts
   - If absolutely necessary, restore `unsafe-eval` but keep other security improvements

## Best Practices for Electron Security

1. **Keep Electron updated**: Always use the latest stable version of Electron
2. **Restrict Node.js integration**: Keep `nodeIntegration: false` and use contextIsolation
3. **Use a strict CSP**: Avoid 'unsafe-inline' and 'unsafe-eval' when possible
4. **Validate input**: Never trust user input that might be used in dynamic code
5. **Enable web security**: Keep `webSecurity: true` in webPreferences
6. **Disable remote content execution**: Set appropriate permissions in your BrowserWindow
7. **Use HTTPS**: For all external resources and API endpoints

## References

- [Electron Security Documentation](https://www.electronjs.org/docs/latest/tutorial/security)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [CSP Evaluator Tool](https://csp-evaluator.withgoogle.com/)