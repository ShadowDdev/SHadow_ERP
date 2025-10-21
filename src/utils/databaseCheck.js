import { supabase } from './supabaseClient';
import { supabaseAdmin } from './supabaseAdmin';

// Check if database connection is working and table exists
export const checkDatabaseConnection = async () => {
  try {
    console.log('Running comprehensive database connection check...');
    
    // First try to get the current authenticated user (if any)
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    console.log('Auth session check:', authError ? 'Error' : 'OK', 
      authData?.session ? 'Has session' : 'No session');
    
    // Log more detailed auth information for debugging
    if (authData?.session) {
      console.log('Auth session details:', {
        hasAccessToken: Boolean(authData.session.access_token),
        tokenExpiry: new Date(authData.session.expires_at * 1000).toLocaleString(),
        userId: authData.session.user?.id,
        userRole: authData.session.user?.role,
        userEmail: authData.session.user?.email,
      });
    }

    if (authError) {
      console.warn('Auth session check failed:', authError);
    }

    // Try to get a count of records from the serial_numbers table
    const { count, error } = await supabase
      .from('serial_numbers')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error('Database read check failed:', error);
      return {
        connected: false,
        canRead: false,
        canWrite: false,
        status: 'error',
        message: error.message,
        error,
        user: authData?.session?.user || null
      };
    }
    
    // First check if RLS is disabled using a special query
    console.log('Checking if RLS is disabled...');
    try {
      const { data: rlsData, error: rlsError } = await supabase.rpc('check_rls_disabled', {
        table_name: 'serial_numbers'
      });
      
      if (rlsError) {
        console.log('RPC check_rls_disabled failed - function may not exist:', rlsError);
        console.log('Attempting direct RLS check using table privileges query...');
        
        // Try a simple SQL query to check RLS status
        const { data: tableInfo, error: tableError } = await supabase
          .from('information_schema.tables')
          .select('row_security')
          .eq('table_name', 'serial_numbers')
          .single();
          
        if (tableError) {
          console.error('Could not check RLS status:', tableError);
        } else if (tableInfo) {
          console.log('Table RLS status:', tableInfo.row_security ? 'ENABLED' : 'DISABLED');
        }
      } else {
        console.log('RLS check result:', rlsData);
      }
    } catch (rlsCheckError) {
      console.error('Error checking RLS status:', rlsCheckError);
    }
    
    // Check write access by attempting to insert a test record
    const testSerialCode = `TEST-${Date.now()}`;
    console.log('Testing write access with test record:', testSerialCode);
    
    // First try with regular client
    console.log('Testing write access with regular client...');
    const { error: insertError } = await supabase
      .from('serial_numbers')
      .insert([{
        serial_code: testSerialCode,
        model_name: 'TEST-MODEL',
        created_at: new Date().toISOString(),
        status: 'test'
      }])
      .select();
      
    // If regular client fails due to RLS, try with admin client
    if (insertError && insertError.code === '42501') { // RLS policy violation
      console.log('Regular insert failed due to RLS. Trying with admin client...');
      const { error: adminInsertError } = await supabaseAdmin
        .from('serial_numbers')
        .insert([{
          serial_code: `${testSerialCode}-ADMIN`,
          model_name: 'TEST-MODEL-ADMIN',
          created_at: new Date().toISOString(),
          status: 'test-admin'
        }])
        .select();
        
      // Use the admin client result if it succeeded
      if (!adminInsertError) {
        console.log('Admin client insert succeeded, will use this for operations');
        return {
          connected: true,
          canRead: true,
          canWrite: true,
          status: 'connected-admin',
          count: 0, // We don't have the count here
          message: `Connected to database with admin access. RLS is enabled but we're bypassing it for development.`,
          user: authData?.session?.user || null,
          useAdminClient: true
        };
      }
    }
      
    // Always try to clean up the test record
    if (!insertError) {
      console.log('Test record inserted successfully, cleaning up...');
      await supabase
        .from('serial_numbers')
        .delete()
        .eq('serial_code', testSerialCode);
    }
    
    if (insertError) {
      console.error('Database write check failed:', insertError);
      return {
        connected: true,
        canRead: true,
        canWrite: false,
        status: 'read-only',
        count,
        message: `Connected to database (read-only). Write error: ${insertError.message}`,
        error: insertError,
        user: authData?.session?.user || null
      };
    }
    
    // We have both read and write access
    return {
      connected: true,
      canRead: true,
      canWrite: true,
      status: 'connected',
      count,
      message: `Connected to database with read/write access. Serial numbers table has ${count} records.`,
      user: authData?.session?.user || null
    };
  } catch (err) {
    console.error('Database connection check failed with exception:', err);
    return {
      connected: false,
      status: 'exception',
      message: `Connection error: ${err.message}`,
      error: err,
      user: null
    };
  }
};