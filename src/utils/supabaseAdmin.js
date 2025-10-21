import { createClient } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';

// For development, reuse the existing client instead of creating a new one
// This avoids the "Multiple GoTrueClient instances" warning
export const supabaseAdmin = supabase;

// Disable the admin client in production environments
if (process.env.NODE_ENV === 'production') {
  console.warn('Admin client should not be used in production environments');
}

// This is now just a placeholder for future admin client implementation
// When you need a real admin client with service role key,
// uncomment and properly configure the code below:

/*
// Initialize the Supabase admin client for operations that need to bypass RLS
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseServiceKey = process.env.REACT_APP_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Supabase URL or service key is missing. Make sure to set your environment variables.');
}

// Create a special admin client that bypasses RLS (FOR PRODUCTION ADMIN OPERATIONS ONLY)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    headers: {
      'X-Client-Info': 'ginix-admin-dashboard-admin',
    }
  }
});
*/