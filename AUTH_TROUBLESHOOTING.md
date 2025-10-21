# Authentication Troubleshooting Guide

If you're experiencing issues with Supabase authentication in the Ginix Admin Dashboard, follow this guide to diagnose and resolve common problems.

## Common Error Messages and Solutions

### "Multiple GoTrueClient instances detected"

**Problem**: You have multiple Supabase client instances initialized in your app.

**Solution**: 
1. We've updated `supabaseAdmin.js` to reuse the same client instance from `supabaseClient.js`
2. Make sure you're always importing the Supabase client from `./utils/supabaseClient.js` and not creating new instances

### "Database error saving new user"

**Problem**: This typically happens when:
1. The auth schema is not properly set up in your Supabase project
2. The user already exists
3. You're using an invalid email format

**Solutions**:

#### 1. Run the Auth Setup Script in Supabase

Run the SQL script `database/setup_auth.sql` in your Supabase SQL Editor to ensure proper auth setup.

#### 2. Check if User Management is Enabled

1. Go to your Supabase Dashboard
2. Navigate to Authentication > Settings
3. Make sure "Enable email signup" is turned ON
4. If using passwordless login, ensure it's properly configured

#### 3. Check Email Format

Make sure you're using a valid email format when registering.

#### 4. Try with Test User

Use the predefined test account:
- Email: test@example.com
- Password: password123

## Using the Auth Bypass for Development

If you need to bypass authentication temporarily:

1. Edit `src/App.js` and use the mock context:
   ```javascript
   // Change this:
   import { SupabaseProvider } from "./contexts/SupabaseContext";
   
   // To this:
   import { SupabaseProvider } from "./contexts/MockSupabaseContext";
   ```

2. Revert when you want to test real authentication again.

## Verifying Your Environment Setup

Run the environment check script:

```bash
npm run check:env
```

Make sure your `.env` file contains both:
- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`

## Database Configuration

If you're getting permission errors:

1. Make sure Row Level Security (RLS) is properly configured
2. Run the following SQL to grant necessary permissions temporarily:

```sql
-- Grant permissions to anonymous users (for development only)
ALTER TABLE auth.users DISABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA auth TO anon;
```

**Warning**: These settings are for development only and should not be used in production.

## Additional Resources

- [Supabase Auth Documentation](https://supabase.io/docs/guides/auth)
- [RLS Documentation](https://supabase.io/docs/guides/auth/row-level-security)