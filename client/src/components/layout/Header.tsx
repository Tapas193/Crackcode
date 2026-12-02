import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Database,
  Settings,
  Bookmark,
  LogOut,
  ChevronDown,
  Code2
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore.js';

interface HeaderProps {
  onToggleMobile: () => void;
  onOpenSyncModal: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/companies': 'Company Explorer',
  '/questions': 'Question Explorer',
  '/planner': 'Preparation Planner',
  '/progress': 'Progress Tracker',
  '/bookmarks': 'Saved Bookmarks',
  '/settings': 'Account & Settings'
};

export const Header: React.FC<HeaderProps> = ({
  onToggleMobile,
  onOpenSyncModal
}) => {
  const { user, isGuest, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentPageLabel = location.pathname.startsWith('/companies/')
    ? 'Company Questions'
    : ROUTE_TITLES[location.pathname] || 'Interview Prep Workspace';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/questions?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm shrink-0">
      {/* Left: Mobile hamburger & breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobile}
          className="md:hidden p-2 text-slate-600 hover:text-[#142B52] hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Open mobile navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/dashboard" className="md:hidden flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#142B52] text-white flex items-center justify-center">
            <Code2 className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-[#142B52] tracking-tight">CRACKCODE</span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs font-semibold text-[#64748B]">Workspace</span>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-bold text-[#142B52]">{currentPageLabel}</span>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div className="flex-1 max-w-md mx-4 hidden sm:block">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 3,399+ questions by title or #ID..."
            className="w-full pl-9 pr-12 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172033] placeholder-[#64748B] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-sm pointer-events-none">
            ↵
          </kbd>
        </form>
      </div>

      {/* Right: Actions & User Dropdown */}
      <div className="flex items-center gap-3">
        {/* Sync Status Button */}
        <button
          type="button"
          onClick={onOpenSyncModal}
          title="Inspect GitHub dataset sync & status"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-white text-[#172033] hover:bg-slate-50 transition-colors shadow-sm"
        >
          <Database className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Sync Status</span>
        </button>

        {/* User Profile Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-[#142B52] text-white font-bold text-xs flex items-center justify-center shadow-sm">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : isGuest ? 'GU' : 'CC'}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-[#172033] leading-none">
                {user?.name || (isGuest ? 'Guest Learner' : 'Candidate')}
              </p>
              <p className="text-[10px] text-[#64748B] font-medium leading-none mt-1">
                {user?.role === 'ADMIN' ? 'Administrator' : isGuest ? 'Guest Preview' : 'Member'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-1 z-40">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-xs font-bold text-[#172033]">
                  {user?.name || (isGuest ? 'Guest Learner' : 'Candidate')}
                </p>
                <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {user?.email || (isGuest ? 'guest@demo.local' : 'candidate@crackcode')}
                </p>
                {isGuest && (
                  <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 rounded">
                    Guest Mode
                  </span>
                )}
              </div>

              <div className="py-1">
                <Link
                  to="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#172033] hover:bg-slate-50 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Account & Settings</span>
                </Link>
                <Link
                  to="/bookmarks"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#172033] hover:bg-slate-50 transition-colors"
                >
                  <Bookmark className="w-4 h-4 text-slate-400" />
                  <span>Saved Bookmarks</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenSyncModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#172033] hover:bg-slate-50 transition-colors text-left"
                >
                  <Database className="w-4 h-4 text-slate-400" />
                  <span>Dataset Synchronization</span>
                </button>
              </div>

              <div className="border-t border-slate-100 py-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
