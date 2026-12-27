import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowLeft, 
  AlertCircle, 
  ShieldCheck, 
  Compass, 
  HelpCircle,
  Database
} from 'lucide-react';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLoginSuccess, onNavigateHome }) => {
  const { signIn, isLoading, error: authError, isSupabaseLive, authorizedEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError('Please enter both administrative email and password.');
      return;
    }

    const success = await signIn(email.trim(), password);
    if (success) {
      onLoginSuccess();
    }
  };

  const handleQuickFillEmail = () => {
    setEmail(authorizedEmail);
  };

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-gold-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-radial-gold opacity-30 pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar Navigation */}
      <div className="absolute top-6 left-6 z-20">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-900 border border-dark-800 hover:border-gold-500/40 text-slate-300 hover:text-white text-xs font-semibold uppercase tracking-wider transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-gold-400" />
          <span>Back to Public Website</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* Logo and Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 p-0.5 mx-auto shadow-gold-glow">
            <div className="w-full h-full bg-dark-950 rounded-[14px] flex items-center justify-center">
              <Compass className="w-7 h-7 text-gold-400" />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
            Administrator Portal
          </h2>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
            Mohammad Mahfooz &bull; Executive CMS
          </p>
        </div>

        {/* Database Mode Pill */}
        <div className="mt-4 flex justify-center">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border ${
            isSupabaseLive
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-gold-500/10 border-gold-500/30 text-gold-400'
          }`}>
            <Database className="w-3.5 h-3.5" />
            <span>
              {isSupabaseLive ? 'Connected: Supabase Auth & PostgreSQL' : 'Local Fallback Mode: Offline Ready'}
            </span>
          </div>
        </div>

        {/* Login Card */}
        <div className="mt-6 bg-dark-900 border border-gold-500/30 rounded-2xl p-8 shadow-2xl relative">
          {(authError || localError) && (
            <div className="mb-6 p-3.5 bg-red-950/70 border border-red-500/40 rounded-xl flex items-start gap-3 text-red-200 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{localError || authError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Administrator Email
                </label>
                <button
                  type="button"
                  onClick={handleQuickFillEmail}
                  className="text-[11px] text-gold-400 hover:text-gold-300 font-medium"
                >
                  Use Default Email
                </button>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder={authorizedEmail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-50 text-dark-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-gold-500/20 active:scale-[0.99] mt-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              <span>{isLoading ? 'Verifying Identity...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 pt-6 border-t border-dark-800 text-center">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-gold-400" />
              <span>Strict Role-Based Access Control</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Public registration is disabled. Only pre-authorized credentials can log in.
            </p>
          </div>
        </div>

        {/* Admin Setup Helper Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setShowSetupGuide(!showSetupGuide)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-gold-400 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to create the Administrator account in Supabase</span>
          </button>
        </div>

        {/* Setup Guide Modal/Accordion */}
        {showSetupGuide && (
          <div className="mt-4 p-5 rounded-xl bg-dark-900 border border-dark-800 text-xs text-slate-300 space-y-3 animate-fade-in text-left">
            <h4 className="font-bold text-gold-400 uppercase tracking-wider text-[11px]">
              Initial Administrator Setup (Supabase Auth)
            </h4>
            <ol className="list-decimal list-inside space-y-2 text-slate-400">
              <li>Log in to your <strong>Supabase Project Dashboard</strong>.</li>
              <li>Navigate to <strong>Authentication &rarr; Users</strong>.</li>
              <li>Click <strong>Add User &rarr; Create User</strong>.</li>
              <li>Enter Mohammad Mahfooz's email: <code className="text-gold-300">{authorizedEmail}</code>.</li>
              <li>Set a secure password for Mohammad Mahfooz and click <strong>Create User</strong>.</li>
              <li>
                In the <strong>SQL Editor</strong>, run:
                <pre className="bg-dark-950 p-2.5 rounded mt-1.5 text-[10px] text-gold-200 overflow-x-auto border border-dark-800">
{`INSERT INTO public.admin_users (id, email, full_name, role)
SELECT id, email, 'Mohammad Mahfooz', 'admin'
FROM auth.users
WHERE email = '${authorizedEmail}'
ON CONFLICT (id) DO NOTHING;`}
                </pre>
              </li>
              <li>You can now log in securely using those exact credentials!</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};
