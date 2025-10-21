import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import AuthDiagnostics from '../../components/AuthDiagnostics';

const AuthDiagnosticsPage = () => {
  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h2" fontWeight="bold" sx={{ mb: "5px" }}>
          AUTH DIAGNOSTICS
        </Typography>
      </Box>
      
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Typography variant="body1" sx={{ mb: 2 }}>
          This page provides diagnostics information for Supabase authentication and database connection.
          Use it to troubleshoot authentication issues.
        </Typography>
      </Paper>
      
      <AuthDiagnostics />
    </Box>
  );
};

export default AuthDiagnosticsPage;