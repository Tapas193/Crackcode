import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout.js';
import { AuthPage } from './pages/AuthPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { CompaniesPage } from './pages/CompaniesPage.js';
import { CompanyDetailsPage } from './pages/CompanyDetailsPage.js';
import { QuestionsPage } from './pages/QuestionsPage.js';
import { PlannerPage } from './pages/PlannerPage.js';
import { ProgressPage } from './pages/ProgressPage.js';
import { BookmarksPage } from './pages/BookmarksPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { useAuthStore } from './stores/authStore.js';
import { Code2, AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#142B52]">Something went wrong</h2>
              <p className="text-xs text-[#64748B] mt-1">{this.state.message}</p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const { isAuthenticated, isGuest, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#142B52] text-white flex items-center justify-center shadow-md animate-pulse">
          <Code2 className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div className="text-center space-y-1.5">
          <h2 className="text-base font-bold text-[#142B52] tracking-tight">CRACKCODE</h2>
          <p className="text-xs text-[#64748B] font-medium">Preparing your interview workspace…</p>
        </div>
        <div className="w-36 h-1 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-[#2563EB] rounded-full w-2/3 animate-pulse" />
        </div>
      </div>
    );
  }

  const hasAccess = isAuthenticated || isGuest;

  return (
    <AppErrorBoundary>
      <BrowserRouter>
        {!hasAccess ? (
          <Routes>
            <Route path="*" element={<AuthPage />} />
          </Routes>
        ) : (
          <AppLayout>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/companies/:slug" element={<CompanyDetailsPage />} />
              <Route path="/questions" element={<QuestionsPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AppLayout>
        )}
      </BrowserRouter>
    </AppErrorBoundary>
  );
};

export default App;
