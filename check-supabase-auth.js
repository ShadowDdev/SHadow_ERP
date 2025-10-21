// check-supabase-auth.js - Script to check Supabase authentication setup
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Initialize the Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase URL or key is missing. Make sure to set your environment variables.');
  process.exit(1);
}

// Create client with minimal options
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAuthSetup() {
  console.log("========== SUPABASE AUTH CHECK ==========");
  console.log(`Supabase URL: ${supabaseUrl}`);
  console.log(`Using anon key: ${supabaseKey.slice(0, 5)}...${supabaseKey.slice(-5)}`);
  
  try {
    // Check if we can access auth.users table (not expected to work with anon key)
    console.log("\nChecking auth schema tables:");
    try {
      const { data: schemaTest, error: schemaError } = await supabase
        .rpc('auth_status');
      
      console.log("Auth status RPC call result:", 
        schemaError ? "Error (expected with anon key)" : "Success");
      
      if (schemaError) {
        console.log("Error:", schemaError.message);
      } else {
        console.log("Auth status:", schemaTest);
      }
    } catch (err) {
      console.log("RPC call failed:", err.message);
    }
    
    // Try a simple signup with a test user to check auth system
    console.log("\nTesting signup functionality:");
    const testEmail = `test${Date.now()}@example.com`;
    const testPassword = 'Test123456!';
    
    console.log(`Test email: ${testEmail}`);
    const { data: signupData, error: signupError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword
    });
    
    if (signupError) {
      console.log(" Signup failed:", signupError.message);
      console.log("Error details:", signupError);
      
      if (signupError.message.includes("Database error saving new user")) {
        console.log("\nRecommendation: Run the SQL script from database/fix_auth_schema.sql");
        console.log("This will properly set up the auth tables required for user registration.");
      }
    } else {
      console.log(" Signup succeeded!");
      console.log("User data:", {
        id: signupData.user?.id,
        email: signupData.user?.email,
        hasSession: Boolean(signupData.session)
      });
    }
    
    console.log("\n========== CHECK COMPLETE ==========");
  } catch (err) {
    console.error("Unexpected error:", err);
  }
}

// Run the check
checkAuthSetup();
