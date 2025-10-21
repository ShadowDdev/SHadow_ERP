# Database Setup and RLS Configuration

This document provides instructions for setting up the database and configuring Row Level Security (RLS) for the Ginix Admin Dashboard application.

## Setting Up the Database

1. Log in to your Supabase project dashboard.

2. Go to the SQL Editor and run the following scripts in order:

   a. Run `database/serial_numbers_table.sql` to create the serial numbers table
   b. Run `database/check_rls_function.sql` to create the helper function for checking RLS status

3. Set up the service role key:

   a. In your Supabase dashboard, go to Project Settings > API
   b. Copy the "service_role key" (not the anon/public key)
   c. Open `.env.development` in your project
   d. Replace the placeholder value for `REACT_APP_SUPABASE_SERVICE_ROLE_KEY` with your actual service role key

## Disabling RLS for Development

For development purposes, we recommend disabling Row Level Security to simplify testing. To disable RLS:

1. In the Supabase dashboard, go to Table Editor
2. Select the `serial_numbers` table
3. Click on "Authentication" in the side menu
4. Find the "Row Level Security (RLS)" section and turn it OFF

Alternatively, you can run this SQL command:

```sql
ALTER TABLE public.serial_numbers DISABLE ROW LEVEL SECURITY;
```

## Setting Up RLS for Production

For production, you should enable proper RLS policies to secure your data. To set up RLS:

1. Enable RLS for the table:

```sql
ALTER TABLE public.serial_numbers ENABLE ROW LEVEL SECURITY;
```

2. Create the necessary policies:

```sql
-- Allow authenticated users to insert
CREATE POLICY insert_policy ON public.serial_numbers 
  FOR INSERT 
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to read all rows
CREATE POLICY select_policy ON public.serial_numbers 
  FOR SELECT 
  TO authenticated
  USING (true);

-- Allow authenticated users to update all rows
CREATE POLICY update_policy ON public.serial_numbers 
  FOR UPDATE 
  TO authenticated
  USING (true);

-- Allow authenticated users to delete all rows
CREATE POLICY delete_policy ON public.serial_numbers 
  FOR DELETE
  TO authenticated
  USING (true);
```

## Troubleshooting

### RLS Policy Violation

If you see errors like "new row violates row-level security policy for table serial_numbers", this means:

1. RLS is enabled for the table, and
2. The current user doesn't have permission according to the policies

Solutions:
- For development: Disable RLS as described above
- For production: Make sure your users are properly authenticated and have the necessary roles/permissions

### 401 Unauthorized Errors

If you see 401 Unauthorized errors when accessing the database:

1. Make sure you're properly authenticated
2. Check if the service role key is correctly set in the environment variables
3. Verify that your Supabase project is active and not paused