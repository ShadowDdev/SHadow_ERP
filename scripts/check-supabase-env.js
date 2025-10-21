// Check if Supabase environment variables are correctly set

console.log("Checking Supabase environment variables...");

// Load environment variables from .env file
try {
  require('dotenv').config();
} catch (error) {
  console.log("dotenv package not found, using process.env directly");
}

// Check for Supabase URL and key
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

console.log("\nSupabase Configuration Status:");
console.log("-----------------------------");

if (!supabaseUrl) {
  console.error("❌ REACT_APP_SUPABASE_URL is not set");
} else {
  console.log("✅ REACT_APP_SUPABASE_URL is set:", maskString(supabaseUrl));
}

if (!supabaseKey) {
  console.error("❌ REACT_APP_SUPABASE_ANON_KEY is not set");
} else {
  console.log("✅ REACT_APP_SUPABASE_ANON_KEY is set:", maskString(supabaseKey));
}

console.log("\nInstructions:");
console.log("-------------");

if (!supabaseUrl || !supabaseKey) {
  console.log("1. Create a .env file in the project root if it doesn't exist");
  console.log("2. Add the following lines to the .env file (replacing with your actual values):");
  console.log("\nREACT_APP_SUPABASE_URL=your-supabase-project-url");
  console.log("REACT_APP_SUPABASE_ANON_KEY=your-supabase-anon-key\n");
  console.log("3. Restart your development server after making these changes");
} else {
  console.log("All Supabase environment variables are properly configured!");
}

// Helper function to mask most of a string for security
function maskString(str) {
  if (str.length <= 8) return "***";
  return str.substring(0, 4) + "..." + str.substring(str.length - 4);
}