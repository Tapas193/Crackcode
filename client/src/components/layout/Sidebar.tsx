import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Code2,
  CalendarRange,
  TrendingUp,
  Bookmark,
  Settings,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore.js';

interface SidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenSyncModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen = false,
  onCloseMobile,
  onOpenSyncModal
}) => {
  const { user, isGuest, logout } = useAuthStore();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/questions', label: 'Questions', icon: Code2 },
    { to: '/planner', label: 'Preparation Planner', icon: CalendarRange },
    { to: '/progress', label: 'Progress', icon: TrendingUp },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#142B52] text-slate-100 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-[#1E3A66] shrink-0">
        <NavLink to="/dashboard" onClick={onCloseMobile} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-md group-hover:bg-[#1D4ED8] transition-colors">
            <Code2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-white">CRACKCODE</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1E3A66] text-blue-300 uppercase tracking-wider">
                DSA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium leading-none mt-0.5">Interview Prep SaaS</p>
          </div>
        </NavLink>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#1E3A66] transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#1E3A66] text-white shadow-sm ring-1 ring-blue-500/30'
                    : 'text-slate-300 hover:bg-[#1E3A66]/50 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-[#60A5FA]' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-blue-400" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Dataset Sync Status Pill */}
      <div className="p-3 mx-3 mb-3 bg-[#1E3A66]/60 rounded-xl border border-[#1E3A66] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-semibold text-slate-200">Dataset Active</span>
          </div>
          <button
            type="button"
            onClick={onOpenSyncModal}
            className="text-[10px] font-medium text-blue-400 hover:text-blue-300 underline"
          >
            Details
          </button>
        </div>
        <div className="text-[11px] text-slate-300 flex items-center justify-between">
          <span>659 Companies</span>
          <span className="text-slate-400">•</span>
          <span>3,399 Problems</span>
        </div>
      </div>

      {/* User Section & Logout */}
      <div className="p-3 border-t border-[#1E3A66] bg-[#0D1E3A] shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : isGuest ? 'GU' : 'CC'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || (isGuest ? 'Guest Learner' : 'Candidate')}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {user?.email || (isGuest ? 'guest@demo.local' : 'candidate@crackcode')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-[#1E3A66] rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed full viewport height, never scrolls away or leaves blank space) */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-[#142B52] border-r border-[#1E3A66] z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm md:hidden transition-opacity"
          onClick={onCloseMobile}
        >
          <div
            className="w-64 h-full bg-[#142B52] shadow-2xl transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
