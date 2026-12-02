import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  ShieldCheck,
  Database,
  RefreshCw,
  LogOut,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuthStore } from '../stores/authStore.js';
import { Button } from '../components/ui/Button.js';
import { SyncStatusModal } from '../components/ui/SyncStatusModal.js';

export const SettingsPage: React.FC = () => {
  const { user, isGuest, logout } = useAuthStore();
  const navigate = useNavigate();

  const initialPrefs = (() => {
    try {
      const raw = localStorage.getItem('crackcode_prefs');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const [dailyHours, setDailyHours] = useState(String(initialPrefs.dailyHours || '2'));
  const [preferredSkill, setPreferredSkill] = useState(initialPrefs.preferredSkill || 'Intermediate');
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [counts, setCounts] = useState({ companies: 659, questions: 3399, relations: 39904 });

  useEffect(() => {
    Promise.all([api.get('/companies?limit=1'), api.get('/questions?limit=1')])
      .then(([compRes, qRes]) => {
        setCounts((prev) => ({
          ...prev,
          companies: compRes.data.pagination?.total ?? prev.companies,
          questions: qRes.data.pagination?.total ?? prev.questions
        }));
      })
      .catch(() => {});
  }, []);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      'crackcode_prefs',
      JSON.stringify({ dailyHours, preferredSkill })
    );
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#E2E8F0]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
          Account & Settings
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Manage your account profile, interview preparation preferences, and platform configurations.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl text-xs text-[#15803D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Your preparation preferences have been saved and applied to the Planner!</span>
        </div>
      )}

      {/* Profile Details Card */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <User className="w-5 h-5 text-[#2563EB]" />
          <div>
            <h2 className="text-base font-bold text-[#172033]">Candidate Profile</h2>
            <p className="text-xs text-[#64748B]">Personal identity and authentication credentials</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#64748B]">Full Name</span>
            <p className="text-sm font-bold text-[#172033]">
              {user?.name || (isGuest ? 'Guest Learner' : 'Candidate')}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#64748B]">Email Address</span>
            <p className="text-sm font-bold text-[#172033]">
              {user?.email || (isGuest ? 'guest@demo.local' : 'candidate@crackcode.dev')}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#64748B]">Account Role</span>
            <div className="pt-0.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  user?.role === 'ADMIN'
                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {user?.role === 'ADMIN'
                    ? 'Platform Administrator'
                    : isGuest
                    ? 'Guest Preview'
                    : 'Standard Member'}
                </span>
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#64748B]">Member Since</span>
            <p className="text-sm font-medium text-[#172033]">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Session Preview'}
            </p>
          </div>
        </div>
      </div>

      {/* Study Preferences Card */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Sliders className="w-5 h-5 text-[#2563EB]" />
          <div>
            <h2 className="text-base font-bold text-[#172033]">Study & Roadmap Preferences</h2>
            <p className="text-xs text-[#64748B]">Configure daily goals and defaults for the Preparation Planner</p>
          </div>
        </div>

        <form onSubmit={handleSavePreferences} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Daily Target Study Hours
              </label>
              <select
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="1">1 Hour / day (1 problem)</option>
                <option value="2">2 Hours / day (2 problems)</option>
                <option value="3">3 Hours / day (3 problems)</option>
                <option value="4">4+ Hours / day (Intensive preparation)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Default Skill Level
              </label>
              <select
                value={preferredSkill}
                onChange={(e) => setPreferredSkill(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="Beginner">Beginner (Foundations first)</option>
                <option value="Intermediate">Intermediate (Standard coding interviews)</option>
                <option value="Advanced">Advanced (Hard & Quant problems)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              Save Preferences
            </Button>
          </div>
        </form>
      </div>

      {/* Dataset & Synchronization Card */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-bold text-[#172033]">Dataset Synchronization</h2>
              <p className="text-xs text-[#64748B]">GitHub repository indexing and data integrity</p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSyncModalOpen(true)}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Inspect Sync Status
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#64748B]">Indexed Companies</span>
            <p className="text-xl font-extrabold font-mono text-[#142B52] mt-0.5">
              {counts.companies.toLocaleString()}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#64748B]">Canonical Questions</span>
            <p className="text-xl font-extrabold font-mono text-[#142B52] mt-0.5">
              {counts.questions.toLocaleString()}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#64748B]">Relationships</span>
            <p className="text-xl font-extrabold font-mono text-[#142B52] mt-0.5">
              {counts.relations.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Account Actions */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#172033]">Sign Out of Workspace</h3>
          <p className="text-xs text-[#64748B]">End your current session on this device</p>
        </div>
        <Button
          variant="danger"
          size="sm"
          onClick={handleLogout}
          leftIcon={<LogOut className="w-4 h-4" />}
        >
          Sign Out
        </Button>
      </div>

      <SyncStatusModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
      />
    </div>
  );
};
