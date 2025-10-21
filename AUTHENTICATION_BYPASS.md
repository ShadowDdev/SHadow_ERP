# Authentication Bypass Configuration

This file documents the changes made to temporarily bypass authentication in the Ginix Admin Dashboard application.

## Changes Made

1. **Created Mock Supabase Context**
   - Created `MockSupabaseContext.js` that simulates Supabase authentication
   - Provides mock user and session data
   - All authentication methods (signIn, signUp, signOut) are mocked

2. **Modified App.js**
   - Removed auth route
   - Used mock SupabaseProvider instead of real one
   - Users are directly authenticated without login screen

3. **Updated Components**
   - Modified Topbar to use mock context
   - Updated ProtectedRoute to always allow access
   - Components use mock user data instead of real authentication

## How to Restore Authentication

When you're ready to implement authentication again, make the following changes:

1. **Remove Mock Context and Use Real Supabase**
   - Replace imports from `MockSupabaseContext` with `SupabaseContext`
   - Update App.js to import from the real context:
   
   ```jsx
   import { SupabaseProvider } from "./contexts/SupabaseContext";
   import AuthPage from "./scenes/auth";
   ```

2. **Restore Auth Route in App.js**
   ```jsx
   <Routes>
     <Route path="/auth" element={<AuthPage />} />
     {/* Other routes */}
   </Routes>
   ```

3. **Restore ProtectedRoute.jsx Authentication Checks**
   ```jsx
   const ProtectedRoute = ({ children }) => {
     const { user, loading } = useSupabase();

     if (loading) {
       return (
         <Box
           display="flex"
           justifyContent="center"
           alignItems="center"
           minHeight="100vh"
         >
           <CircularProgress />
         </Box>
       );
     }

     if (!user) {
       return <Navigate to="/auth" replace />;
     }

     return children;
   };
   ```

## Notes

- This is a temporary modification intended for development purposes
- No authentication checks are performed while in this mode
- All protected routes are freely accessible
- The Supabase backend integration can still be completed separately
- When implementing authentication, remember to test both standard login and the bypass method