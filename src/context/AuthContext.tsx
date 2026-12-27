import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminUser } from '../types';

interface AuthContextType {
  user: AdminUser | null;
  isAdmin: boolean;
  isLoading: boolean;
  isAuthenticating: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  isSupabaseLive: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LEGACY_LOCAL_ADMIN_KEY = 'mahfooz_admin_session';

function hasAuthorizedRole(role: unknown): role is 'admin' | 'superadmin' {
  return role === 'admin' || role === 'superadmin';
}

function clearLegacyLocalSession(): void {
  try {
    localStorage.removeItem(LEGACY_LOCAL_ADMIN_KEY);
  } catch {
    // Ignore storage access errors
  }
}

async function forceSupabaseSignOut(): Promise<void> {
  clearLegacyLocalSession();
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Error signing out unverified session:', err);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const isSigningInRef = useRef<boolean>(false);
  const authOpIdRef = useRef<number>(0);

  const isSupabaseLive = isSupabaseConfigured();

  async function verifyAdminRecord(authUser: User): Promise<AdminUser | null> {
    if (!supabase || !authUser?.id || !authUser?.email) {
      return null;
    }

    try {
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

      if (adminRecord.id !== authUser.id || !emailMatches || !hasAuthorizedRole(adminRecord.role)) {
        return null;
      }

      return {
        id: adminRecord.id,
        email: adminRecord.email,
        full_name: adminRecord.full_name || 'Administrator',
        role: adminRecord.role,
        created_at: adminRecord.created_at
      };
    } catch (err) {
      console.error('Error verifying admin_users authorization:', err);
      return null;
    }
  }

  useEffect(() => {
    let isMounted = true;

    // Remove any legacy offline demo session from localStorage
    clearLegacyLocalSession();

    if (!isSupabaseLive || !supabase) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    const initializeSession = async () => {
      const opId = ++authOpIdRef.current;
      let hasSession = false;
      try {
        const {
          data: { session },
          error: sessionError
        } = await supabase!.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (session?.user) {
          hasSession = true;
          const verifiedAdmin = await verifyAdminRecord(session.user);
          if (!isMounted || isSigningInRef.current || authOpIdRef.current !== opId) {
            return;
          }
          if (!verifiedAdmin) {
            await forceSupabaseSignOut();
            if (isMounted && authOpIdRef.current === opId) {
              setUser(null);
            }
          } else {
            setUser(verifiedAdmin);
          }
        } else if (isMounted && !isSigningInRef.current && authOpIdRef.current === opId) {
          setUser(null);
        }
      } catch (err) {
        console.error('Error verifying Supabase session:', err);
        if (hasSession) {
          await forceSupabaseSignOut();
        }
        if (isMounted && !isSigningInRef.current && authOpIdRef.current === opId) {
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

      const opId = ++authOpIdRef.current;

      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(null);
        return;
      }

      try {
        const verifiedAdmin = await verifyAdminRecord(session.user);
        if (!isMounted || isSigningInRef.current || authOpIdRef.current !== opId) return;

        if (!verifiedAdmin) {
          await forceSupabaseSignOut();
          if (isMounted && authOpIdRef.current === opId) {
            setUser(null);
            setError('Access denied: Your account is not an authorized administrator.');
          }
        } else {
          setUser(verifiedAdmin);
          setError(null);
        }
      } catch (err) {
        console.error('Auth state verification failed:', err);
        await forceSupabaseSignOut();
        if (isMounted && authOpIdRef.current === opId) {
          setUser(null);
          setError('Access denied: Unable to verify administrator authorization.');
        }
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [isSupabaseLive]);

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsAuthenticating(true);
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      setIsAuthenticating(false);
      return false;
    }

    if (!isSupabaseLive || !supabase) {
      setError(
        'Supabase authentication is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
      );
      setIsAuthenticating(false);
      return false;
    }

    isSigningInRef.current = true;
    const opId = ++authOpIdRef.current;
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (signInError || !data?.user || !data?.session) {
        if (data?.user || data?.session) {
          await forceSupabaseSignOut();
        }
        setError(signInError?.message || 'Invalid email or password.');
        setUser(null);
        return false;
      }

      const verifiedAdmin = await verifyAdminRecord(data.user);
      if (!verifiedAdmin) {
        await forceSupabaseSignOut();
        setUser(null);
        setError(
          'Access denied: Your account is not registered as an administrator with an active admin or superadmin role.'
        );
        return false;
      }

      if (authOpIdRef.current === opId) {
        setUser(verifiedAdmin);
      }
      return authOpIdRef.current === opId;
    } catch (err: any) {
      await forceSupabaseSignOut();
      setError(err?.message || 'Authentication failed. Please check your network connection.');
      setUser(null);
      return false;
    } finally {
      isSigningInRef.current = false;
      setIsAuthenticating(false);
    }
  };

  const signOut = async () => {
    authOpIdRef.current += 1;
    setIsAuthenticating(true);
    try {
      await forceSupabaseSignOut();
    } finally {
      setUser(null);
      setError(null);
      setIsAuthenticating(false);
    }
  };

  const isAdmin = Boolean(
    isSupabaseLive &&
      supabase &&
      user &&
      user.id &&
      user.email &&
      hasAuthorizedRole(user.role)
  );

  return (
    <AuthContext.Provider
      value={{
        user: isAdmin ? user : null,
        isAdmin,
        isLoading,
        isAuthenticating,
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
