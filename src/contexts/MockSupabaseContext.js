import React, { createContext, useState, useContext } from 'react';

// Create the context
const SupabaseContext = createContext();

// Create the context provider for development (bypass authentication)
export const SupabaseProvider = ({ children }) => {
  // Mock user for development
  const mockUser = {
    id: 'dev-user-id',
    email: 'dev@example.com',
    user_metadata: {
      name: 'Development User'
    },
    role: 'authenticated'
  };

  // Mock session
  const mockSession = {
    access_token: 'mock-token',
    refresh_token: 'mock-refresh-token',
    user: mockUser,
    expires_at: Math.floor(Date.now() / 1000) + 3600 // 1 hour from now
  };

  // Set up state with mock data
  const [user] = useState(mockUser);
  const [session] = useState(mockSession);
  const [loading] = useState(false);

  // Mock authentication functions
  const signIn = async () => {
    console.log('Mock signIn called');
    return { data: { user: mockUser, session: mockSession }, error: null };
  };

  const signUp = async () => {
    console.log('Mock signUp called');
    return { data: { user: mockUser, session: mockSession }, error: null };
  };

  const signOut = async () => {
    console.log('Mock signOut called');
    return { error: null };
  };

  const bypassAuth = async () => {
    console.log('Mock bypassAuth called');
    return { user: mockUser, error: null };
  };

  // Export all values
  const value = {
    signUp,
    signIn,
    signOut,
    bypassAuth,
    user,
    session,
    loading
  };

  return (
    <SupabaseContext.Provider value={value}>
      {children}
    </SupabaseContext.Provider>
  );
};

// Create a custom hook to use the context
export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};