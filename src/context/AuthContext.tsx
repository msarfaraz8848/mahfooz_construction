import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminUser } from '../types';

interface AuthContextType {
  user: AdminUser | null;
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  isSupabaseLive: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LEGACY_LOCAL_ADMIN_KEY = 'mahfooz_admin_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const isSigningInRef = useRef<boolean>(false);

  const isSupabaseLive = isSupabaseConfigured();

  async function verifyAdminRecord(authUser: User): Promise<AdminUser | null> {
    if (!supabase || !authUser?.id || !authUser?.email) {
      return null;
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('id, email, full_name, role, created_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (adminError || !adminRecord) {
      return null;
    }

    const emailMatches =
      typeof adminRecord.email === 'string' &&
      adminRecord.email.trim().toLowerCase() === authUser.email.trim().toLowerCase();

    const hasValidRole = adminRecord.role === 'admin' || adminRecord.role === 'superadmin';

    if (adminRecord.id !== authUser.id || !emailMatches || !hasValidRole) {
      return null;
    }

    return {
      id: adminRecord.id,
      email: adminRecord.email,
      full_name: adminRecord.full_name || 'Administrator',
      role: adminRecord.role,
      created_at: adminRecord.created_at
    };
  }

  useEffect(() => {
    let isMounted = true;

    // Remove any legacy offline demo session from localStorage
    try {
      localStorage.removeItem(LEGACY_LOCAL_ADMIN_KEY);
    } catch {
      // Ignore storage access errors
    }

    if (!isSupabaseLive || !supabase) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    const initializeSession = async () => {
      try {
        const {
          data: { session },
          error: sessionError
        } = await supabase!.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (session?.user) {
          const verifiedAdmin = await verifyAdminRecord(session.user);
          if (!verifiedAdmin) {
            await supabase!.auth.signOut();
            if (isMounted) {
              setUser(null);
            }
          } else if (isMounted) {
            setUser(verifiedAdmin);
          }
        } else if (isMounted) {
          setUser(null);
        }
      } catch (err) {
        console.error('Error verifying Supabase session:', err);
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted || isSigningInRef.current) return;

      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(null);
        return;
      }

      const verifiedAdmin = await verifyAdminRecord(session.user);
      if (!isMounted) return;

      if (!verifiedAdmin) {
        await supabase!.auth.signOut();
        setUser(null);
        setError('Access denied: Your account is not an authorized administrator.');
      } else {
        setUser(verifiedAdmin);
        setError(null);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [isSupabaseLive]);

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      setIsLoading(false);
      return false;
    }

    if (!isSupabaseLive || !supabase) {
      setError(
        'Supabase authentication is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
      );
      setIsLoading(false);
      return false;
    }

    isSigningInRef.current = true;
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (signInError || !data.user) {
        setError(signInError?.message || 'Invalid email or password.');
        setUser(null);
        return false;
      }

      const verifiedAdmin = await verifyAdminRecord(data.user);
      if (!verifiedAdmin) {
        await supabase.auth.signOut();
        setUser(null);
        setError(
          'Access denied: Your account is not registered as an administrator with an active admin or superadmin role.'
        );
        return false;
      }

      setUser(verifiedAdmin);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check your network connection.');
      setUser(null);
      return false;
    } finally {
      isSigningInRef.current = false;
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      if (isSupabaseLive && supabase) {
        await supabase.auth.signOut();
      }
      localStorage.removeItem(LEGACY_LOCAL_ADMIN_KEY);
    } finally {
      setUser(null);
      setError(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: Boolean(user && (user.role === 'admin' || user.role === 'superadmin')),
        isLoading,
        error,
        signIn,
        signOut,
        isSupabaseLive
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
