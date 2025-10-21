# Development Auth Setup

This document outlines how to set up authentication for development purposes using a local bypass method rather than a fully configured Supabase project.

## Using Mock Authentication

If you're developing features that don't specifically require real authentication, you can use the mock authentication system:

1. Edit `src/App.js` to use the MockSupabaseContext:

```javascript
// Change this:
import { SupabaseProvider } from "./contexts/SupabaseContext";

// To this:
import { SupabaseProvider } from "./contexts/MockSupabaseContext";
```

2. With mock authentication, you'll automatically be logged in with a development user, and no real authentication will be performed.

## Using Test Account in Real Authentication

If you want to test the real authentication flow:

1. Ensure you're using the real SupabaseContext in App.js:
```javascript
import { SupabaseProvider } from "./contexts/SupabaseContext";
```

2. On the login screen, click "Sign In as Test User" to use the test credentials:
   - Email: test@example.com
   - Password: password123

3. If using your own Supabase project, you'll need to create this test user in the Supabase Dashboard:
   - Go to Authentication > Users
   - Click "New User"
   - Enter the test credentials

## Local Development Without Supabase

If you need to develop entirely offline or without Supabase:

1. Use the mock context as described above
2. Ensure all components that interact with the database have fallback functionality

## Switching Between Auth Methods

Create a `.env.development` file with:
```
REACT_APP_USE_MOCK_AUTH=true
```

And update App.js to conditionally import the appropriate context:

```javascript
// Conditionally import the real or mock context
const SupabaseContextProvider = process.env.REACT_APP_USE_MOCK_AUTH === 'true' 
  ? require('./contexts/MockSupabaseContext').SupabaseProvider 
  : require('./contexts/SupabaseContext').SupabaseProvider;
```

## Troubleshooting

If you encounter auth issues in development:

1. See AUTH_TROUBLESHOOTING.md for detailed solutions
2. Check that your environment variables are correctly set
3. Try clearing your localStorage by running in the browser console:
```javascript
localStorage.clear()
```