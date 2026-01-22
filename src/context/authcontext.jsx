import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Sign Up Function
  const signUp = async (email, password, username, fullName) => {
    // First, check if username already exists
    const { data: existingUser } = await supabase
      .from('user_profiles')
      .select('username')
      .eq('username', username)
      .single();
    
    if (existingUser) {
      throw new Error('Username already taken');
    }

    // Sign up the user
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password 
    });
    if (error) throw error;

    // Create user profile with username
    if (data.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([
          {
            user_id: data.user.id,
            username: username,
            email: email,
            full_name: fullName
          }
        ]);
      
      if (profileError) throw profileError;
    }

    return data;
  };

  // Sign In Function
  const signIn = async (emailOrUsername, password) => {
    // Check if input is an email or username
    const isEmail = emailOrUsername.includes('@');
    
    let email = emailOrUsername;
    
    // If it's a username, look up the email from user_profiles
    if (!isEmail) {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('email')
        .eq('username', emailOrUsername)
        .single();
      
      if (profileError || !profile) {
        throw new Error('Username not found');
      }
      
      email = profile.email;
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    });
    
    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        throw new Error('User not found or invalid credentials');
      }
      throw error;
    }
    
    return data;
  };

  // Sign Out Function
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    signUp,
    signIn,
    signOut,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};