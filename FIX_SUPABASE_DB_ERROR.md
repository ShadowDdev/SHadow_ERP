# Fixing Supabase Authentication Database Error

This guide will help you fix the "Database error saving new user" issue you're encountering with Supabase authentication.

## The Problem

When you try to sign up a new user, you receive a 500 Internal Server Error with the message "Database error saving new user". This occurs because:

1. The Supabase auth schema tables aren't properly set up
2. The auth_status function is missing
3. The necessary permissions for user creation aren't configured

## Solution: Run the SQL Script

You need to run the SQL script we've created in `database/fix_auth_schema.sql` in your Supabase SQL Editor. 

### Step 1: Access Your Supabase SQL Editor

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project (with URL: https://xahiiymeonrvyttfhjdp.supabase.co)
3. Click on "SQL Editor" in the left sidebar

### Step 2: Execute the SQL Script

1. Copy the contents of `database/fix_auth_schema.sql`
2. Paste it into the SQL Editor
3. Click "Run" to execute the script

The script will:
- Create the auth schema if it doesn't exist
- Set up the necessary tables (auth.users and auth.identities)
- Create required indexes
- Create a public.users view for easier access
- Set up the auth_status function that was missing
- Grant appropriate permissions
- Create a test user (test@example.com / password123)

### Step 3: Verify the Fix

After running the SQL script, you can run the check-supabase-auth.js script again to verify that authentication is working properly:

```
node check-supabase-auth.js
```

You should now be able to create new users without encountering the database error.

## Alternative: Use Supabase Management API

If you're having trouble with the SQL script, you can use the Supabase Management API to reset your auth schema:

1. Navigate to your project settings in Supabase
2. Go to API section and get your service role key (not the anon key)
3. Use the Supabase Management API to reset the auth schema

## Prevention for the Future

This error typically happens because:

1. The Supabase project was created without the auth system properly initialized
2. Custom SQL might have interfered with the auth tables
3. The Supabase auth schema was not properly maintained during updates

By running the SQL script, you'll restore the proper auth schema and be able to create users again.