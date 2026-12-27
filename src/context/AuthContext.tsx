import React, { createContext, useContext, useEffect, useState } from 'react';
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
  authorizedEmail: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_ADMIN_KEY = 'mahfooz_admin_session';
const DEFAULT_ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@mahfoozconstruction.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isSupabaseLive = isSupabaseConfigured();

  useEffect(() => {
    async function initializeAuth() {
      setIsLoading(true);
      setError(null);

      if (isSupabaseLive && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            await verifyAndSetUser(session.user);
          } else {
            setUser(null);
          }
        } catch (err: any) {
          console.error('Error fetching Supabase session:', err);
          setUser(null);
        }

        // Listen for auth state changes
        const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            await verifyAndSetUser(session.user);
          } else {
            setUser(null);
          }
        });

        setIsLoading(false);
        return () => {
          authListener.subscription.unsubscribe();
        };
      } else {
        // Fallback local persistence check
        const savedSession = localStorage.getItem(LOCAL_ADMIN_KEY);
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            setUser(parsed);
          } catch {
            localStorage.removeItem(LOCAL_ADMIN_KEY);
            setUser(null);
          }
        }
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, [isSupabaseLive]);

  async function verifyAndSetUser(authUser: any) {
    if (!supabase) return;

    // Query admin_users table to verify this user is truly authorized
    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (adminError || !adminRecord) {
      // If table check fails, verify against authorized email environment variable as fallback
      if (authUser.email?.toLowerCase() === DEFAULT_ADMIN_EMAIL.toLowerCase()) {
        setUser({
          id: authUser.id,
          email: authUser.email,
          full_name: 'Mohammad Mahfooz',
          role: 'admin'
        });
      } else {
        await supabase.auth.signOut();
        setUser(null);
        setError('Access denied: Your account is not authorized as an administrator for Mohammad Mahfooz.');
      }
    } else {
      setUser({
        id: adminRecord.id,
        email: adminRecord.email,
        full_name: adminRecord.full_name || 'Mohammad Mahfooz',
        role: adminRecord.role || 'admin',
        created_at: adminRecord.created_at
      });
    }
  }

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    // Verify email format and input
    if (!email || !password) {
      setError('Please provide both email and password.');
      setIsLoading(false);
      return false;
    }

    if (isSupabaseLive && supabase) {
      try {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (signInError) {
          setError(signInError.message || 'Invalid email or password.');
          setIsLoading(false);
          return false;
        }

        if (data.user) {
          // Verify admin role
          const { data: adminRecord } = await supabase
            .from('admin_users')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const isEmailMatch = data.user.email?.toLowerCase() === DEFAULT_ADMIN_EMAIL.toLowerCase();

          if (!adminRecord && !isEmailMatch) {
            await supabase.auth.signOut();
            setError('Access Denied: This account is not authorized to access the Mohammad Mahfooz administrative dashboard.');
            setIsLoading(false);
            return false;
          }

          setUser({
            id: data.user.id,
            email: data.user.email || email,
            full_name: adminRecord?.full_name || 'Mohammad Mahfooz',
            role: 'admin'
          });
          setIsLoading(false);
          return true;
        }
      } catch (err: any) {
        setError(err.message || 'Authentication failed. Please check network connection.');
        setIsLoading(false);
        return false;
      }
    } else {
      // Offline/Local development demo check:
      // Accepts authorized administrator email or 'admin'
      const isAuthorized = email.trim().toLowerCase() === DEFAULT_ADMIN_EMAIL.toLowerCase() ||
                           email.trim().toLowerCase() === 'admin@mahfoozconstruction.com' ||
                           email.trim().toLowerCase() === 'admin';

      if (!isAuthorized) {
        setError(`Access Denied: Only the authorized email (${DEFAULT_ADMIN_EMAIL}) can sign in.`);
        setIsLoading(false);
        return false;
      }

      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        setIsLoading(false);
        return false;
      }

      const adminProfile: AdminUser = {
        id: 'local-admin-mahfooz',
        email: email.trim(),
        full_name: 'Mohammad Mahfooz',
        role: 'admin',
        created_at: new Date().toISOString()
      };

      setUser(adminProfile);
      localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify(adminProfile));
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const signOut = async () => {
    setIsLoading(true);
    if (isSupabaseLive && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LOCAL_ADMIN_KEY);
    setUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: !!user,
        isLoading,
        error,
        signIn,
        signOut,
        isSupabaseLive,
        authorizedEmail: DEFAULT_ADMIN_EMAIL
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
