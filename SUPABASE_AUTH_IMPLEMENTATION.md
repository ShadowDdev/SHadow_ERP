# Supabase Authentication Implementation

This document explains how Supabase authentication has been implemented in the Ginix Admin Dashboard application, including the development bypass mechanism.

## Authentication Components

### 1. Supabase Client Setup

The Supabase client is initialized in `src/utils/supabaseClient.js`:

```javascript
import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
```

### 2. Authentication Utilities

Authentication methods are defined in `src/utils/supabaseUtils.js`:

```javascript
export const auth = {
  // Sign up a new user
  signUp: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  },

  // Sign in an existing user
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign out the current user
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get the current session
  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  },

  // Get the current user
  getUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },
};
```

### 3. Authentication Context

The SupabaseContext provides authentication state throughout the application in `src/contexts/SupabaseContext.js`:

```javascript
export const SupabaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  
  // Authentication state management
  useEffect(() => {
    // Get initial session and subscribe to auth changes
    // ...
  }, []);
  
  // Methods for authentication
  const value = {
    signUp: supabaseAuth.signUp,
    signIn: supabaseAuth.signIn,
    signOut: supabaseAuth.signOut,
    bypassAuth,
    user,
    session,
    loading
  };
  
  // ...
};
```

### 4. Authentication UI Component

The Auth component provides the login/signup UI in `src/components/Auth.jsx`:

```jsx
const Auth = () => {
  // State for form fields, loading states, and messages
  
  // Authentication methods
  const handleAuth = async (e) => {
    // Sign in or sign up logic
  };
  
  // Test user login
  const handleTestUserLogin = async () => {
    // Test user login logic
  };
  
  // Bypass authentication (development only)
  const handleBypassLogin = async () => {
    // Development bypass logic
  };
  
  // Render login/signup form
  return (
    // Form JSX with input fields and buttons
  );
};
```

## Development Bypass Authentication

For development and testing purposes, a bypass authentication method has been implemented:

### 1. Bypass Implementation in SupabaseContext

```javascript
// Bypass auth function for development
const bypassAuth = async () => {
  console.log('Bypassing authentication for development');
  const mockUser = {
    id: 'mock-user-id',
    email: 'dev@example.com',
    user_metadata: {
      name: 'Development User'
    },
    role: 'authenticated'
  };
  
  const mockSession = {
    access_token: 'mock-token',
    refresh_token: 'mock-refresh-token',
    user: mockUser,
    expires_at: Math.floor(Date.now() / 1000) + 3600 // 1 hour from now
  };
  
  // Set user and session state
  setUser(mockUser);
  setSession(mockSession);
  
  // Save to localStorage to persist the session
  localStorage.setItem('supabase.auth.token', JSON.stringify({
    currentSession: mockSession,
    expiresAt: mockSession.expires_at * 1000
  }));
  
  return { user: mockUser, error: null };
};
```

### 2. Bypass Button in Auth Component

```jsx
<Button
  onClick={handleBypassLogin}
  variant="outlined"
  color="secondary"
  fullWidth
  sx={{ mt: 1 }}
>
  {bypassLoading ? (
    <CircularProgress size={24} color="inherit" />
  ) : (
    'Bypass Authentication (Development)'
  )}
</Button>
```

## Content Security Policy Configuration

To allow Supabase API requests, the Content Security Policy in `public/electron.js` has been configured to allow connections to Supabase domains:

```javascript
"Content-Security-Policy": [
  // ...
  "connect-src 'self' http://localhost:* ws://localhost:* https://*.supabase.co wss://*.supabase.co https://*.supabase.in;",
  // ...
]
```

## Important Notes

1. **Environment Variables**: The Supabase URL and anonymous key should be set as environment variables:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`

2. **Development Only**: The bypass authentication is intended for development and testing only and should not be exposed in production builds.

3. **Session Management**: Authentication state is managed through React context and persisted via the Supabase auth listeners.