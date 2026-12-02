import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle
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
  const [loadingDemo, setLoadingDemo] = useState(false);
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

  const handleQuickDemo = async () => {
    setLoadingDemo(true);
    setValidationError(null);
    clearError();
    const success = await login('demo@crackcode.dev', 'Password123!');
    setLoadingDemo(false);
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  const handleGuest = () => {
    enterAsGuest();
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col selection:bg-[#2563EB] selection:text-white">
      {/* Top Left: Brand Logo Only */}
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

      {/* Center: Clean Authentication Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-md p-6 sm:p-8 space-y-6">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                clearError();
                setValidationError(null);
                setMode('login');
              }}
              className={`py-2 text-xs font-bold rounded-md transition-all ${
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
                setMode('register');
              }}
              className={`py-2 text-xs font-bold rounded-md transition-all ${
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
            <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-lg text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError || error}</span>
            </div>
          )}

          {/* Forgot password notice */}
          {forgotPasswordNotice && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center justify-between">
              <span>Use Demo Login below or sign in with your account.</span>
              <button
                type="button"
                onClick={() => setForgotPasswordNotice(false)}
                className="text-xs text-blue-700 hover:text-blue-900 ml-2 font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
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
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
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
                <label htmlFor="remember-me" className="ml-2 block text-xs text-[#64748B]">
                  Remember me
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || loadingDemo}
              className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Clean Footer Options */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleQuickDemo}
              disabled={loadingDemo || submitting}
              className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] disabled:opacity-50"
            >
              {loadingDemo ? 'Signing in...' : 'Demo Login'}
            </button>
            <button
              type="button"
              onClick={handleGuest}
              className="font-medium text-[#64748B] hover:text-[#142B52]"
            >
              Guest Mode →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
