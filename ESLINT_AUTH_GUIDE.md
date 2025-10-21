# Authentication Integration Guide (ESLint Compatible)

This guide explains how to use the updated authentication system that is now compatible with ESLint standards.

## Understanding the Authentication System

The application now supports both real Supabase authentication and mock authentication for development purposes, using a clean ESLint-compatible approach.

### Key Components:

1. **Flexible Authentication Provider**:
   - All imports are properly structured at the top of files
   - Both authentication providers are imported and selected conditionally
   - Environment variables control which provider is used

2. **Environment Variable Control**:
   - `REACT_APP_USE_MOCK_AUTH=true` - Use mock authentication
   - `REACT_APP_USE_MOCK_AUTH=false` - Use real Supabase authentication

## Using Authentication

### Running the Application

You have several options to run the application with different authentication modes:

#### With Mock Authentication (Development)

```bash
# Run with React development server (web)
npm run dev:mock-auth

# Run with Electron (desktop)
npm run electron:mock-auth
```

#### With Real Authentication (Supabase)

```bash
# Run with React development server (web)
npm run dev:real-auth

# Run with Electron (desktop)
npm run electron:real-auth
```

### Setting the Environment Variable

You can set the authentication mode in your `.env` file:

```
REACT_APP_USE_MOCK_AUTH=true   # For mock authentication
REACT_APP_USE_MOCK_AUTH=false  # For real authentication
```

## Creating New Components

When creating new components that need authentication:

1. Import both authentication hooks:

```javascript
import { useSupabase as useRealSupabase } from "../contexts/SupabaseContext";
import { useSupabase as useMockSupabase } from "../contexts/MockSupabaseContext";
```

2. Create the conditional hook based on the environment variable:

```javascript
const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';
const useSupabase = useMockAuth ? useMockSupabase : useRealSupabase;
```

3. Use the hook in your component:

```javascript
const { user, signOut } = useSupabase();
```

## Testing Authentication

### With Real Authentication:
- You'll need to properly configure Supabase
- Use the login form at `/auth` route
- Try the test credentials: test@example.com / password123

### With Mock Authentication:
- You'll be automatically logged in
- No real authentication is performed

## Troubleshooting

If you encounter ESLint issues:
- Make sure all imports are at the top of your files
- Avoid using require() inside component functions
- Check AUTH_TROUBLESHOOTING.md for other issues