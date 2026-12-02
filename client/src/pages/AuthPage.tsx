import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore.js';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isGuest, login, register, enterAsGuest, error, clearError } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quickRoleLoading, setQuickRoleLoading] = useState<'demo' | 'admin' | null>(null);
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState(false);

  useEffect(() => {
    if (isAuthenticated || isGuest) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isGuest, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (mode === 'register') {
      if (password.length < 8) {
        setValidationError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setValidationError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    let success = false;
    if (mode === 'login') {
      success = await login(email, password);
    } else {
      success = await register(name, email, password);
    }
    setSubmitting(false);

    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  const handleQuickLogin = async (role: 'demo' | 'admin') => {
    setQuickRoleLoading(role);
    setValidationError(null);
    clearError();
    const targetEmail = role === 'admin' ? 'admin@crackcode.dev' : 'demo@crackcode.dev';
    const success = await login(targetEmail, 'Password123!');
    setQuickRoleLoading(null);
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  const handleGuest = () => {
    enterAsGuest();
    navigate('/dashboard', { replace: true });
  };

  const isBusy = submitting || quickRoleLoading !== null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.06),_transparent_55%)] flex flex-col selection:bg-[#2563EB] selection:text-white">
      {/* Top Left: Minimal Brand Logo Only */}
      <header className="px-6 sm:px-10 pt-6 sm:pt-8">
        <div className="inline-flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#142B52] flex items-center justify-center text-white shadow-sm">
            <Code2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#142B52]">
            CRACKCODE
          </span>
        </div>
      </header>

      {/* Center: Polished Authentication Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-[430px] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_10px_35px_-5px_rgba(20,43,82,0.08)] p-7 sm:p-8 space-y-6">
          {/* Card Heading */}
          <div className="text-center space-y-1">
            <h1 className="text-xl font-extrabold text-[#142B52] tracking-tight">
              {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
            </h1>
            <p className="text-xs text-[#64748B]">
              {mode === 'login'
                ? 'Continue your company-wise interview preparation'
                : 'Start tracking DSA progress across 650+ companies'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                clearError();
                setValidationError(null);
                setForgotPasswordNotice(false);
                setMode('login');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-[#142B52] shadow-sm'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                clearError();
                setValidationError(null);
                setForgotPasswordNotice(false);
                setMode('register');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white text-[#142B52] shadow-sm'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Banner */}
          {(error || validationError) && (
            <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-xl text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError || error}</span>
            </div>
          )}

          {/* Forgot Password Info */}
          {forgotPasswordNotice && (
            <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#1D4ED8] flex items-center justify-between gap-2">
              <span>Use <strong>Sign in as Demo</strong> below for instant access.</span>
              <button
                type="button"
                onClick={() => setForgotPasswordNotice(false)}
                className="text-xs font-bold hover:opacity-75 shrink-0"
              >
                ✕
              </button>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] hover:border-slate-300 border border-[#E2E8F0] rounded-xl text-xs text-[#172033] placeholder-slate-400 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] hover:border-slate-300 border border-[#E2E8F0] rounded-xl text-xs text-[#172033] placeholder-slate-400 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#172033]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotPasswordNotice(true)}
                    className="text-[11px] text-[#2563EB] hover:text-[#1D4ED8] font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#F8FAFC] hover:border-slate-300 border border-[#E2E8F0] rounded-xl text-xs text-[#172033] placeholder-slate-400 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] hover:border-slate-300 border border-[#E2E8F0] rounded-xl text-xs text-[#172033] placeholder-slate-400 focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-[#64748B] select-none cursor-pointer">
                  Remember me
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center pt-1">
            <div className="border-t border-[#E2E8F0] w-full" />
            <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] shrink-0">
              Quick Access
            </span>
            <div className="border-t border-[#E2E8F0] w-full" />
          </div>

          {/* Two Clean Action Buttons: Sign as Demo & Sign as Admin */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleQuickLogin('demo')}
              disabled={isBusy}
              className="py-2.5 px-3 bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#BFDBFE] text-[#142B52] hover:text-[#1D4ED8] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {quickRoleLoading === 'demo' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
              ) : (
                <UserIcon className="w-3.5 h-3.5 text-[#2563EB]" />
              )}
              <span>Sign in as Demo</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              disabled={isBusy}
              className="py-2.5 px-3 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] hover:border-slate-300 text-[#142B52] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {quickRoleLoading === 'admin' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#142B52]" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-[#142B52]" />
              )}
              <span>Sign in as Admin</span>
            </button>
          </div>
        </div>

        {/* Subtle Guest Option Outside Card */}
        <button
          type="button"
          onClick={handleGuest}
          className="mt-5 text-xs font-medium text-[#64748B] hover:text-[#142B52] transition-colors"
        >
          Continue as Guest →
        </button>
      </main>
    </div>
  );
};
