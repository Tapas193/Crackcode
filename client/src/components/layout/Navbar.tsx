import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Code2,
  Building2,
  CalendarCheck,
  BarChart3,
  Bookmark,
  Database,
  LogOut,
  User as UserIcon,
  Layers,
  Sparkles
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore.js';
import { SyncStatusModal } from '../ui/SyncStatusModal.js';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated, isGuest, logout } = useAuthStore();
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Companies', path: '/companies', icon: Building2 },
    { name: 'Questions', path: '/questions', icon: Layers },
    { name: 'Planner', path: '/planner', icon: CalendarCheck },
    { name: 'Progress', path: '/progress', icon: Code2 },
    { name: 'Bookmarks', path: '/bookmarks', icon: Bookmark }
  ];

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0f274a] via-[#1e3a8a] to-[#2563eb] flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-105 transition-transform text-white">
                <Code2 className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-[#0f274a]">
                  CRACKCODE
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200 font-bold">
                  PRO
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? 'text-blue-900 bg-blue-50 border border-blue-200 shadow-sm'
                        : 'text-slate-600 hover:text-[#0f274a] hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Sync Status Button */}
            <button
              onClick={() => setSyncModalOpen(true)}
              title="Dataset Synchronization & Statistics"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-blue-700" />
              <span className="hidden sm:inline">659 Companies</span>
            </button>

            {/* User Session */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <span className="block text-xs font-bold text-[#0f274a] truncate max-w-[120px]">
                      {user.name}
                    </span>
                    <span className="block text-[10px] text-slate-500 font-medium">
                      {user.role === 'ADMIN' ? 'Admin' : 'Candidate'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isGuest ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <span className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-medium">
                  Guest Mode
                </span>
                <button
                  onClick={logout}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Sign In
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Sync Drawer Modal */}
      <SyncStatusModal isOpen={syncModalOpen} onClose={() => setSyncModalOpen(false)} />
    </>
  );
};
