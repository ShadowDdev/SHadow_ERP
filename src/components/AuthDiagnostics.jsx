import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Alert, CircularProgress, Button } from '@mui/material';
import { useSupabase } from '../contexts/SupabaseContext';
import { supabase } from '../utils/supabaseClient';
import { checkDatabaseConnection } from '../utils/databaseCheck';

/**
 * Component to check the status of Supabase authentication and database connection
 * Use this for debugging authentication issues
 */
const AuthDiagnostics = () => {
  const { user, session } = useSupabase();
  const [loading, setLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState(null);
  const [authTables, setAuthTables] = useState(null);
  const [error, setError] = useState(null);

  const runDatabaseCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check database connection
      const status = await checkDatabaseConnection();
      setDbStatus(status);
      
      // Check if auth tables exist
      if (status.connected) {
        try {
          // First try with standard permissions
          const { data: schemaData, error: schemaError } = await supabase
            .from('pg_namespace')
            .select('nspname')
            .eq('nspname', 'auth')
            .single();
            
          if (schemaError && schemaError.code !== 'PGRST116') {
            console.log('Auth schema check error:', schemaError);
          }
          
          const hasAuthSchema = Boolean(schemaData);
          
          // Try a safer check for auth users table existence
          const { data: viewData, error: viewError } = await supabase
            .from('users')
            .select('count')
            .limit(1);
            
          const hasUsersView = Boolean(viewData) && !viewError;
          
          setAuthTables({
            hasAuthSchema,
            hasUsersView,
            schemaError: schemaError?.message,
            viewError: viewError?.message
          });
        } catch (err) {
          console.error('Auth tables check error:', err);
          setError(`Error checking auth tables: ${err.message}`);
        }
      }
    } catch (err) {
      console.error('Database check error:', err);
      setError(`Error checking database: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    runDatabaseCheck();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Authentication Diagnostics
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Authentication Status
        </Typography>
        
        {user ? (
          <>
            <Alert severity="success" sx={{ mb: 2 }}>
              User is authenticated
            </Alert>
            
            <Typography variant="subtitle1">User ID: {user.id}</Typography>
            <Typography variant="subtitle1">Email: {user.email}</Typography>
            <Typography variant="subtitle1">Role: {user.role || 'No role defined'}</Typography>
            
            {session && (
              <>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Session Expires: {new Date(session.expires_at * 1000).toLocaleString()}
                </Typography>
                <Typography variant="subtitle1">
                  Has Access Token: {Boolean(session.access_token).toString()}
                </Typography>
              </>
            )}
          </>
        ) : (
          <Alert severity="warning">
            Not authenticated. Please sign in to see auth status.
          </Alert>
        )}
      </Paper>
      
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Database Connection Status
        </Typography>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress />
          </Box>
        ) : dbStatus ? (
          <>
            <Alert 
              severity={dbStatus.connected ? 'success' : 'error'} 
              sx={{ mb: 2 }}
            >
              {dbStatus.message}
            </Alert>
            
            <Typography variant="subtitle1">
              Connected: {dbStatus.connected ? 'Yes' : 'No'}
            </Typography>
            <Typography variant="subtitle1">
              Can Read: {dbStatus.canRead ? 'Yes' : 'No'}
            </Typography>
            <Typography variant="subtitle1">
              Can Write: {dbStatus.canWrite ? 'Yes' : 'No'}
            </Typography>
            
            {dbStatus.error && (
              <Box sx={{ mt: 2, p: 1, bgcolor: '#ffebee', borderRadius: 1 }}>
                <Typography variant="subtitle1" color="error">
                  Error: {dbStatus.error.message}
                </Typography>
                <Typography variant="body2" color="error">
                  Code: {dbStatus.error.code}
                </Typography>
              </Box>
            )}
          </>
        ) : (
          <Alert severity="info">No database status available.</Alert>
        )}
      </Paper>
      
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Auth Schema Status
        </Typography>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress />
          </Box>
        ) : authTables ? (
          <>
            <Alert 
              severity={authTables.hasAuthSchema || authTables.hasUsersView ? 'success' : 'warning'} 
              sx={{ mb: 2 }}
            >
              {authTables.hasAuthSchema || authTables.hasUsersView ? 
                'Auth schema is available' : 
                'Auth schema is not properly set up'}
            </Alert>
            
            <Typography variant="subtitle1">
              Auth Schema Exists: {authTables.hasAuthSchema ? 'Yes' : 'No'}
            </Typography>
            <Typography variant="subtitle1">
              Users View Exists: {authTables.hasUsersView ? 'Yes' : 'No'}
            </Typography>
            
            {(authTables.schemaError || authTables.viewError) && (
              <Box sx={{ mt: 2, p: 1, bgcolor: '#fff8e1', borderRadius: 1 }}>
                <Typography variant="subtitle1" color="text.secondary">
                  Note: Limited permissions prevent full schema check. This is normal.
                </Typography>
              </Box>
            )}
            
            <Box sx={{ mt: 2 }}>
              <Alert severity="info">
                If the auth schema is not set up, please run the SQL script in database/fix_auth_schema.sql
              </Alert>
            </Box>
          </>
        ) : (
          <Alert severity="info">No auth schema status available.</Alert>
        )}
      </Paper>
      
      <Box sx={{ mt: 3 }}>
        <Button 
          variant="contained" 
          onClick={runDatabaseCheck} 
          disabled={loading}
        >
          {loading ? 'Running Checks...' : 'Re-run Diagnostics'}
        </Button>
      </Box>
    </Box>
  );
};

export default AuthDiagnostics;