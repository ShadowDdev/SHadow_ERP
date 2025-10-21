import React from 'react';
import { Box, useTheme } from '@mui/material';
import Auth from '../../components/Auth';
import { tokens } from '../../theme';

const AuthPage = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: colors.primary[400],
      }}
    >
      <Box
        sx={{
          backgroundColor: colors.primary[500],
          borderRadius: '4px',
          boxShadow: '0px 0px 15px rgba(0, 0, 0, 0.1)',
          width: '100%',
          maxWidth: '500px',
          p: 4,
        }}
      >
        <Auth />
      </Box>
    </Box>
  );
};

export default AuthPage;