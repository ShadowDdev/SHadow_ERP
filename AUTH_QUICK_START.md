# Authentication Quick-Start Guide

This guide provides quick instructions for setting up and using authentication in the Ginix Admin Dashboard.

## 1. Choose Your Authentication Mode

You now have two options for authentication:

### Option A: Mock Authentication (for development)

Use mock authentication to bypass the need for a real Supabase backend:

```bash
npm run use:mock-auth
```

This will:
1. Create a flexible App.js that uses mock authentication
2. Set the environment variable REACT_APP_USE_MOCK_AUTH=true
3. You'll be automatically "logged in" with a mock user

### Option B: Real Authentication (with Supabase)

Use real authentication with your Supabase project:

```bash
npm run use:real-auth
```

This will:
1. Create a flexible App.js that uses real authentication
2. Set the environment variable REACT_APP_USE_MOCK_AUTH=false
3. You'll need to log in with valid credentials

## 2. Configure Your Environment

Create a `.env` file based on the `.env.example`:

```bash
cp .env.example .env
```

Edit the `.env` file with your actual Supabase credentials:

```
REACT_APP_SUPABASE_URL=your-project-url
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
REACT_APP_USE_MOCK_AUTH=false  # Set to 'true' for mock auth
```

## 3. Run the Application

Start the application:

```bash
npm run electron:dev
```

## 4. Authentication Flows

### With Real Authentication:
- You'll be redirected to the `/auth` route when not logged in
- Sign up with an email and password
- Sign in with existing credentials
- Use the "Sign In as Test User" button for the test account
- Logout option available in the top bar

### With Mock Authentication:
- You'll be automatically logged in with a mock user
- No real authentication is performed
- Useful for focusing on other features

## 5. Troubleshooting

If you encounter authentication issues:

1. Check the AUTH_TROUBLESHOOTING.md file for solutions
2. Make sure your environment variables are correctly set
3. Try switching to mock authentication to isolate issues:
   ```bash
   npm run use:mock-auth
   ```

## 6. More Information

For more detailed information:
- DEV_AUTH_SETUP.md - Development authentication setup
- SUPABASE_AUTH_SETUP.md - Full Supabase setup instructions
- AUTH_TROUBLESHOOTING.md - Solving common problems