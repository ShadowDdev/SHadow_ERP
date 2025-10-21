import React, { useState } from 'react';
import { useSupabase } from '../contexts/SupabaseContext';
import { Box, Button, TextField, Typography, Alert, CircularProgress, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const { signIn, signUp, user, bypassAuth } = useSupabase();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [testUserLoading, setTestUserLoading] = useState(false);
  const [bypassLoading, setBypassLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isSignUp) {
        // Add more validation for signup
        if (!email || !email.includes('@') || !password || password.length < 6) {
          throw new Error('Please provide a valid email and password (min 6 characters)');
        }
        
        console.log('Attempting to sign up with email:', email);
        const { data, error } = await signUp(email, password);
        
        if (error) {
          console.error('Signup error details:', error);
          throw error;
        }
        
        console.log('Signup response:', data);
        
        // Show different messages based on whether email confirmation is required
        if (data?.user && !data?.session) {
          setSuccess('Sign up successful! Check your email for confirmation link.');
        } else if (data?.user && data?.session) {
          setSuccess('Sign up successful! You are now logged in.');
          // Redirect after short delay
          setTimeout(() => navigate('/'), 1500);
        } else {
          setSuccess('Sign up successful! Please log in.');
        }
      } else {
        const { data, error } = await signIn(email, password);
        
        if (error) {
          console.error('Signin error details:', error);
          throw error;
        }
        
        setSuccess('Signed in successfully!');
        
        // Redirect to dashboard after successful login
        setTimeout(() => navigate('/'), 1000);
      }
    } catch (error) {
      console.error('Authentication error:', error);
      // Provide more user-friendly error messages
      if (error.message.includes('email')) {
        setError('Please provide a valid email address');
      } else if (error.message.includes('password')) {
        setError('Password must be at least 6 characters');
      } else if (error.message.includes('Database error')) {
        setError('Server error. Please try again or use the test account.');
      } else {
        setError(error.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Function to handle test user login
  const handleTestUserLogin = async () => {
    setTestUserLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Use a predefined test user account
      const testEmail = 'test@example.com';
      const testPassword = 'testpassword123';
      
      // Sign in with test credentials
      const { error } = await signIn(testEmail, testPassword);
      
      if (error) {
        // If login fails, create a test user account first
        console.log('Test user login failed, attempting to create test user');
        const { error: signUpError } = await signUp(testEmail, testPassword);
        
        if (signUpError) {
          throw signUpError;
        }
        
        // Try logging in again
        const { error: retryError } = await signIn(testEmail, testPassword);
        if (retryError) {
          throw retryError;
        }
      }
      
      setSuccess('Signed in as test user successfully!');
    } catch (error) {
      console.error('Test login error:', error);
      setError(`Test login failed: ${error.message}`);
    } finally {
      setTestUserLoading(false);
    }
  };

  if (user) {
    return (
      <Box p={3}>
        <Typography variant="h5">You are already logged in</Typography>
        <Typography>Email: {user.email}</Typography>
      </Box>
    );
  }

  return (
    <Box
      p={3}
      component="form"
      onSubmit={handleAuth}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        maxWidth: 400,
        mx: 'auto',
      }}
    >
      <Typography variant="h5">
        {isSignUp ? 'Create an account' : 'Sign in to your account'}
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}

      <TextField
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        required
        fullWidth
      />

      <TextField
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        required
        fullWidth
      />

      <Button 
        type="submit" 
        variant="contained" 
        color="primary" 
        disabled={loading} 
        fullWidth
      >
        {loading ? (
          <CircularProgress size={24} color="inherit" />
        ) : isSignUp ? (
          'Sign Up'
        ) : (
          'Sign In'
        )}
      </Button>

      <Button
        onClick={() => setIsSignUp(!isSignUp)}
        variant="text"
        color="secondary"
      >
        {isSignUp
          ? 'Already have an account? Sign In'
          : "Don't have an account? Sign Up"}
      </Button>
      
      <Divider sx={{ my: 2 }}>OR</Divider>
      
      <Button
        onClick={handleTestUserLogin}
        variant="outlined"
        color="info"
        fullWidth
        sx={{ mt: 1 }}
      >
        {testUserLoading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          'Sign In as Test User'
        )}
      </Button>

      <Button
        onClick={handleBypassLogin}
        variant="outlined"
        color="secondary"
        fullWidth
        sx={{ mt: 1 }}
      >
        {bypassLoading ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          'Bypass Authentication (Development)'
        )}
      </Button>
    </Box>
  );

  async function handleBypassLogin() {
    try {
      setBypassLoading(true);
      setError(null);
      
      const { error } = await bypassAuth();
      
      if (error) {
        setError(error.message);
        return;
      }
      
      setSuccess('Bypassed authentication successfully!');
      // Redirect to dashboard after short delay to show success message
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err) {
      console.error('Bypass auth error:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setBypassLoading(false);
    }
  }
};

export default Auth;