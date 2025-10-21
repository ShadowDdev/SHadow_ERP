import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase URL or key is missing. Make sure to set your environment variables.');
}

// Create client with additional options for more reliable connections
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,  // Changed to false for more reliable auth in Electron
    storageKey: 'ginix-admin-supabase-auth'
  },
  global: {
    headers: {
      'X-Client-Info': 'ginix-admin-dashboard'
    }
  },
  // Add generous timeouts for slower connections
  realtime: {
    timeout: 60000 // 60 seconds
  }
});