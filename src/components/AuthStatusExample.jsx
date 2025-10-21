import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSupabase as useRealSupabase } from '../contexts/SupabaseContext';
import { useSupabase as useMockSupabase } from '../contexts/MockSupabaseContext';

/**
 * Example component showing the correct pattern for using authentication
 * in a way that's compatible with ESLint rules
 */
const AuthStatusExample = () => {
  const navigate = useNavigate();
  
  // Use the appropriate authentication hook based on environment variable
  const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';
  const useSupabase = useMockAuth ? useMockSupabase : useRealSupabase;
  
  // Use the selected hook
  const { user, signOut } = useSupabase();
  
  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };
  
  return (
    <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: 2, mt: 2 }}>
      <Typography variant="h6">Authentication Example Component</Typography>
      
      {user ? (
        <Box>
          <Typography variant="body1">
            Logged in as: {user.email || 'Unknown User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Using {useMockAuth ? 'mock' : 'real'} authentication
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            sx={{ mt: 2 }}
            onClick={handleSignOut}
          >
            Sign Out
          </Button>
        </Box>
      ) : (
        <Box>
          <Typography variant="body1" color="error">
            Not logged in
          </Typography>
          <Button
            variant="contained"
            color="primary"
            sx={{ mt: 2 }}
            onClick={() => navigate('/auth')}
          >
            Go to Login
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default AuthStatusExample;