# Fixing Supabase Authentication Issues

Based on the code analysis, there are a few issues with the current Supabase authentication setup that need to be fixed:

## Issue 1: Database Error Saving New User

The error "Database error saving new user" suggests that the Supabase authentication system might not have proper database tables or permissions set up correctly. Let's fix that.

### Steps to Fix Authentication Issues:

1. **Run the SQL Setup Script**: Execute the provided SQL script (`database/fix_auth_schema.sql`) in your Supabase SQL Editor to properly set up the authentication schema.

2. **Check Environment Variables**: Ensure your `.env` file has the correct Supabase URL and anon key:
   ```
   REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key
   REACT_APP_USE_MOCK_AUTH=false
   ```

3. **Enable Row Level Security Policies**: Make sure RLS policies are properly set up for the auth schema.

## Issue 2: Multiple GoTrueClient Instances

The warning "Multiple GoTrueClient instances detected" has already been fixed by reusing the supabase client instance in `supabaseAdmin.js`. No action needed.

## Issue 3: Using the Test User for Development

A test user has been set up in the SQL script. You can sign in using:
- Email: `test@example.com`
- Password: `password123`

Alternatively, use the "Bypass Authentication (Development)" button during development.

## Troubleshooting Steps:

If you're still encountering issues:

1. **Check Database Connection**: Navigate to `/check-database` route to run database diagnostics.

2. **Verify Tables Creation**: Go to your Supabase dashboard and confirm the auth tables have been created properly.

3. **Check Authentication Logs**: In your Supabase dashboard, go to Authentication > Users to see if registration attempts are being logged.

4. **Inspect Network Requests**: Use your browser's developer tools to monitor network requests when signing up to see the specific error returned by Supabase.

5. **Enable Email Confirmations**: You might need to disable email confirmations in your Supabase Authentication settings for testing.

## Getting Access to Supabase Admin Features:

If you need admin access to manage users:

1. Add the service role key (WARNING: NEVER expose this key in client-side code):
   ```
   REACT_APP_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

2. Update `src/utils/supabaseAdmin.js` to use the proper service role key by uncommenting the commented code.