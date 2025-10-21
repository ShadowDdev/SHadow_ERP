import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { auth as supabaseAuth } from '../utils/supabaseUtils';

// Create the context
const SupabaseContext = createContext();

// Create the context provider
export const SupabaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get the initial session
    const getInitialSession = async () => {
      try {
        const { data } = await supabaseAuth.getSession();
        setSession(data.session);
        setUser(data.session?.user ?? null);
      } catch (error) {
        console.error('Error getting initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Subscribe to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log(`Supabase auth event: ${event}`);
        setSession(newSession);
        setUser(newSession?.user ?? null);
        setLoading(false);
      }
    );

    // Cleanup function
    return () => {
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []);

  // Bypass auth function for development
  const bypassAuth = async () => {
    console.log('Bypassing authentication for development');
    const mockUser = {
      id: 'mock-user-id',
      email: 'dev@example.com',
      user_metadata: {
        name: 'Development User'
      },
      role: 'authenticated'
    };
    
    const mockSession = {
      access_token: 'mock-token',
      refresh_token: 'mock-refresh-token',
      user: mockUser,
      expires_at: Math.floor(Date.now() / 1000) + 3600 // 1 hour from now
    };
    
    // Small delay to simulate network request
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setUser(mockUser);
    setSession(mockSession);
    
    // Save to localStorage to persist the session
    localStorage.setItem('supabase.auth.token', JSON.stringify({
      currentSession: mockSession,
      expiresAt: mockSession.expires_at * 1000
    }));
    
    return { user: mockUser, error: null };
  };

  const value = {
    signUp: supabaseAuth.signUp,
    signIn: supabaseAuth.signIn,
    signOut: supabaseAuth.signOut,
    bypassAuth, // Add the bypass method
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