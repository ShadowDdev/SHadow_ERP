// CSP verification script
// To use this script, add it to a <script> tag in index.html to check CSP status at runtime

(function() {
  console.log('======= CSP VERIFICATION =======');
  
  // Function to check if a CSP is present via meta tag
  function checkMetaCSP() {
    const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    if (metaCSP) {
      console.log('✅ CSP Meta Tag found:', metaCSP.getAttribute('content'));
      return true;
    } else {
      console.log('❌ No CSP Meta Tag found in HTML');
      return false;
    }
  }
  
  // Function to check if the CSP is being enforced by the browser
  function checkBrowserCSP() {
    try {
      // Try to create a potentially unsafe function - this should be blocked by CSP
      // if 'unsafe-eval' is not allowed
      const testFunc = new Function('return true');
      console.log('⚠️ Unsafe eval allowed! CSP may not be properly enforced');
      return false;
    } catch (err) {
      console.log('✅ CSP blocking unsafe eval:', err.message);
      return true;
    }
  }
  
  // Function to check HTTP headers via fetch
  function checkHeaderCSP() {
    // This only works when running from a server, not in file:// protocol
    if (window.location.protocol !== 'file:') {
      fetch(window.location.href)
        .then(response => {
          const csp = response.headers.get('Content-Security-Policy');
          if (csp) {
            console.log('✅ CSP Header found:', csp);
          } else {
            console.log('❌ No CSP Header found in response');
          }
        })
        .catch(err => {
          console.log('❌ Error checking CSP header:', err);
        });
    } else {
      console.log('ℹ️ Cannot check CSP headers in file:// protocol');
    }
  }
  
  // Run checks
  const metaCSPPresent = checkMetaCSP();
  const cspEnforced = checkBrowserCSP();
  
  // Overall assessment
  if (metaCSPPresent && cspEnforced) {
    console.log('✅ CSP VERIFICATION PASSED: CSP appears to be correctly configured');
  } else if (metaCSPPresent && !cspEnforced) {
    console.log('⚠️ CSP PARTIALLY WORKING: Meta tag present but not fully enforced');
  } else if (!metaCSPPresent && cspEnforced) {
    console.log('✅ CSP ENFORCED: No meta tag but CSP is enforced (likely via HTTP header)');
  } else {
    console.log('❌ CSP NOT WORKING: No CSP detected or enforced');
  }
  
  // Check header CSP after basic checks
  checkHeaderCSP();
  
  console.log('==============================');
})();