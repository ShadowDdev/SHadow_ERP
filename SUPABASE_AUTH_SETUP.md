# Supabase Authentication Setup Guide

This document provides instructions for setting up and configuring Supabase authentication for the Ginix Admin Dashboard.

## 1. Create a Supabase Project

If you haven't already created a Supabase project:

1. Go to [Supabase](https://app.supabase.com/) and sign in or create an account
2. Click "New Project"
3. Enter a name for your project
4. Choose a database password (save this securely)
5. Select a region close to your users
6. Click "Create new project"

## 2. Get your API Keys

Once your project is created:

1. Go to your project's dashboard
2. Click on the "Settings" icon in the sidebar
3. Click on "API" in the settings menu
4. You'll find your project URL and anon/public key on this page

## 3. Configure Environment Variables

Create a `.env` file in the root of your project (if it doesn't exist already) and add the following:

```
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values from step 2.

## 4. Setup Auth Settings in Supabase

1. Go to your Supabase project dashboard
2. Click on "Authentication" in the sidebar
3. Go to "Settings" tab
4. Configure the following settings:

### Site URL

Set the Site URL to match your application URL. For development, this can be:
- http://localhost:5004 (for React development mode)

### Redirect URLs

Add the following redirect URLs:
- http://localhost:5004/auth/callback
- http://localhost:5004
- your-production-url.com/auth/callback (if you have a production URL)

### Enable Email Providers

1. Under "Email Auth" enable:
   - Email sign-in
   - "Confirm email" can be turned off for development
   - Set a custom email template if desired

## 5. Verify Configuration

Run the verification script to ensure your environment variables are correctly set:

```
node scripts/check-supabase-env.js
```

## 6. Test Authentication

1. Start your application
2. Navigate to the `/auth` route
3. Try to sign up with a new email and password
4. Verify that after login you are redirected to the dashboard

## 7. Create Default Auth Policies

For basic row-level security in your database, run the following SQL in the Supabase SQL editor:

```sql
-- Enable RLS on all tables
ALTER TABLE public.serial_numbers ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users
CREATE POLICY "Allow authenticated users full access to serial_numbers"
ON public.serial_numbers
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
```

## Troubleshooting

If you encounter issues with authentication:

1. Check browser console for errors
2. Verify that environment variables are correctly set
3. Ensure that your Supabase project URL and API key are correct
4. Check that your redirect URLs are correctly configured in Supabase