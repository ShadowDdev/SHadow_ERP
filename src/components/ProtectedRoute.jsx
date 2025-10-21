import React from 'react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useSupabase as useRealSupabase } from '../contexts/SupabaseContext';
import { useSupabase as useMockSupabase } from '../contexts/MockSupabaseContext';

// Determine whether we're using mock auth
const useMockAuth = process.env.REACT_APP_USE_MOCK_AUTH === 'true';

const ProtectedRoute = ({ children }) => {
  // Use the appropriate hook based on environment variable
  const useSupabase = useMockAuth ? useMockSupabase : useRealSupabase;
  const { user, loading } = useSupabase();

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Only redirect to auth if:
  // 1. We're using real auth (not mock)
  // 2. No user is authenticated
  if (!user && !useMockAuth) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

export default ProtectedRoute;