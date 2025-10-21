// network-check.js - Check connectivity to Supabase
require('dotenv').config();
const https = require('https');
const dns = require('dns');

// Get the Supabase URL from environment variables
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
if (!supabaseUrl) {
  console.error('REACT_APP_SUPABASE_URL is not defined in .env file');
  process.exit(1);
}

// Extract the domain from the URL
const domain = new URL(supabaseUrl).hostname;
console.log(`Checking connectivity to Supabase domain: ${domain}`);

// Step 1: DNS resolution check
console.log('\n1. Testing DNS resolution...');
dns.lookup(domain, (err, address) => {
  if (err) {
    console.log(` DNS resolution failed: ${err.message}`);
    console.log(`\nPossible solutions:`);
    console.log(`- Check your internet connection`);
    console.log(`- Try using a different DNS server`);
    console.log(`- Verify the domain name is correct in your .env file`);
  } else {
    console.log(` DNS resolution succeeded. IP address: ${address}`);
    
    // Step 2: HTTPS connection check
    console.log('\n2. Testing HTTPS connection...');
    const req = https.get(supabaseUrl, (res) => {
      console.log(` HTTPS connection succeeded. Status code: ${res.statusCode}`);
      console.log(`\nYour Supabase URL appears to be valid and accessible.`);
      
      // Test authentication endpoint specifically
      console.log('\n3. Testing auth endpoint...');
      const authUrl = `${supabaseUrl}/auth/v1/`;
      const authReq = https.get(authUrl, (authRes) => {
        console.log(` Auth endpoint is accessible. Status code: ${authRes.statusCode}`);
        console.log(`\nYour Supabase authentication service appears to be running.`);
        console.log(`\nIf you're still having issues, it might be related to:`);
        console.log(`- Browser network settings or proxy configuration`);
        console.log(`- Firewall or security software blocking connections`);
        console.log(`- Supabase service disruption (check status.supabase.com)`);
      });
      
      authReq.on('error', (authErr) => {
        console.log(` Auth endpoint check failed: ${authErr.message}`);
        console.log(`\nThis suggests an issue with the Supabase auth service.`);
      });
    });
    
    req.on('error', (e) => {
      console.log(` HTTPS connection failed: ${e.message}`);
      console.log(`\nPossible solutions:`);
      console.log(`- Check your internet connection`);
      console.log(`- Verify the URL is correct in your .env file`);
      console.log(`- Check if your network blocks HTTPS connections`);
    });
  }
});
