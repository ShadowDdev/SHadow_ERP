# Ginix Admin Dashboard with Supabase

This project has been integrated with Supabase for authentication and database functionality.

## Supabase Setup Instructions

### Step 1: Create a Supabase Project

1. Sign up or log in to [Supabase](https://app.supabase.io/)
2. Create a new project
3. Note your project URL and anon/public API key

### Step 2: Set Up Environment Variables

Create a `.env` file in the project root (if not already present) and add the following:

```
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the actual values from your Supabase dashboard.

### Step 3: Set Up Database Tables

For the Projects demo page, create a table in Supabase:

1. Go to the SQL Editor in your Supabase dashboard
2. Run the following SQL commands to create the projects table:

```sql
-- Create Projects Table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR NOT NULL,
  description TEXT,
  status VARCHAR NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for authenticated users
CREATE POLICY "Allow full access for authenticated users" 
  ON projects
  FOR ALL
  TO authenticated
  USING (true);
```

### Step 4: Authentication Setup

The authentication system is already integrated with the following features:

- Sign up with email/password
- Sign in with email/password
- Protected routes (must be logged in to access)
- User profile information in the top navbar

### Step 5: Running the Application

1. Install dependencies:
```
npm install
```

2. Start the development server:
```
npm run electron:dev
```

### Available Features

- **Authentication**: Login, sign up and protected routes
- **Projects Management**: Full CRUD operations for projects table
- **User Profile**: View and manage user information

### Extending the Application

To add more tables and functionality:

1. Create additional tables in Supabase
2. Use the `SupabaseTableCrud` component as a template for new pages
3. Add new routes in `App.js`
4. Add navigation links in `Sidebar.jsx`

## Important Utilities

- `src/utils/supabaseClient.js` - Connection to Supabase
- `src/utils/supabaseUtils.js` - Helper functions for auth, database, and storage operations
- `src/contexts/SupabaseContext.js` - React context for Supabase authentication
- `src/components/SupabaseTableCrud.jsx` - Reusable CRUD component for Supabase tables