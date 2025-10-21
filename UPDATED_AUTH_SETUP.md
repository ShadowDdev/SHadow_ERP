# Detailed Supabase Authentication Setup Guide

This document provides comprehensive instructions for setting up and configuring Supabase authentication for the Ginix Admin Dashboard.

## Quick Setup

For a guided setup experience, run the included PowerShell script:

```powershell
.\fix-auth-setup.ps1
```

This script will check your environment variables and guide you through running the SQL setup script.

## Manual Setup Steps

### 1. Create a Supabase Project (If Needed)

If you haven't already created a Supabase project:

1. Go to [Supabase](https://app.supabase.com/) and sign in or create an account
2. Click "New Project"
3. Enter a name for your project
4. Choose a database password (save this securely)
5. Select a region close to your users
6. Click "Create new project"

### 2. Configure Environment Variables

Create or update your `.env` file in the root of your project with the following:

```
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_USE_MOCK_AUTH=false
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values from your Supabase dashboard (Settings → API).

Set `REACT_APP_USE_MOCK_AUTH=true` during development if you need to work without a Supabase connection.

### 3. Run the Database Setup SQL Script

1. Go to your Supabase dashboard
2. Navigate to the SQL Editor
3. Open the file `database/fix_auth_schema.sql` from this repository
4. Execute the entire script

This script will:
- Create auth schema if it doesn't exist
- Set up users and identities tables
- Create necessary indexes
- Create a public users view
- Grant appropriate permissions
- Create a helper function for authentication status
- Create a test user (email: test@example.com, password: password123)

### 4. Configure Supabase Authentication Settings

1. Go to your Supabase project dashboard
2. Click on "Authentication" in the sidebar
3. Go to "Settings" tab
4. Configure the following settings:

#### Site URL and Redirect URLs

- Site URL: Your application URL (e.g., http://localhost:3000 for development)
- Redirect URLs: Add your application URLs (e.g., http://localhost:3000/*)

#### Email Auth

- Enable Email signup (recommended)
- Enable "Confirm email" option based on your requirements
- Customize email templates if needed

#### External OAuth Providers (Optional)

Configure any external providers like Google, GitHub, etc., if needed.

## Testing Authentication

To test the authentication:

1. Start the application
2. Navigate to the login page
3. Use the test credentials:
   - Email: `test@example.com`
   - Password: `password123`

Or register a new user with the signup form.

## Troubleshooting Common Issues

### "Database error saving new user"

This usually indicates issues with the database schema or permissions.

1. Make sure you've run the `fix_auth_schema.sql` script
2. Check that the auth schema and tables exist in your Supabase database
3. Verify that the RLS policies are correctly set up

### Multiple GoTrueClient Warning

If you see "Multiple GoTrueClient instances detected" warning:

1. Make sure you're importing the Supabase client from `supabaseClient.js`
2. Avoid creating new client instances with `createClient()`

### Email Confirmation Required

If users can't log in immediately after registration:

1. Go to Authentication → Settings in your Supabase dashboard
2. Under "Email Auth", disable "Confirm email" or set it to "Optional"

### Access Token Expiry

By default, Supabase access tokens expire after 1 hour. To change this:

1. Go to Authentication → Settings in your Supabase dashboard
2. Under "JWT Expiry", change the expiry time as needed

## Advanced Configuration

### Using Service Role Key (For Admin Operations Only)

For operations that need to bypass RLS policies:

1. Add the service role key to your environment variables (NEVER expose this key in client-side code):
   ```
   REACT_APP_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

2. Update `src/utils/supabaseAdmin.js` to use the proper service role key by uncommenting the commented code.

### Custom User Metadata

To store additional user data:

1. Use the `raw_user_meta_data` field in the `auth.users` table
2. Update this data using Supabase's `updateUser` function

## Security Best Practices

1. Never expose your service role key in client-side code
2. Always use SSL/HTTPS in production
3. Implement proper Row Level Security (RLS) policies
4. Use environment variables for all sensitive information
5. Regularly audit your authentication logs

## Next Steps

After setting up authentication:

1. Implement Role-Based Access Control (RBAC) if needed
2. Set up RLS policies for your other tables
3. Configure user profiles and additional user metadata
4. Set up logging and monitoring for authentication events

For more information, refer to the [Supabase Auth documentation](https://supabase.com/docs/guides/auth).