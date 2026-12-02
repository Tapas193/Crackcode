import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Code2,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  TrendingUp,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { useAuthStore } from '../stores/authStore.js';
import { ProgressSummary, ActivityDay, CompanyProgress } from '../types/index.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { EmptyState } from '../components/ui/EmptyState.js';
import { Button } from '../components/ui/Button.js';

export const ProgressPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ProgressSummary>({
    totalQuestions: 3399,
    totalCompanies: 659,
    totalSolved: 0,
    solvedEasy: 0,
    solvedMedium: 0,
    solvedHard: 0,
    attemptedCount: 0,
    revisionCount: 0,
    bookmarkedCount: 0,
    streak: 0,
    overallCompletionRate: '0.0'
  });
  const [activity, setActivity] = useState<ActivityDay[]>([]);
  const [companyProgress, setCompanyProgress] = useState<CompanyProgress[]>([]);

  const fetchProgress = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/progress');
      if (res.data.summary) {
        setSummary(res.data.summary);
        setActivity(res.data.activity || []);
        setCompanyProgress(res.data.companyProgress || []);
      }
    } catch (err: any) {
      console.error('Error fetching progress metrics:', err);
      setError(getErrorMessage(err, 'Failed to load progress analytics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, [isAuthenticated]);

  const difficultyData = [
    { name: 'Easy', value: summary.solvedEasy, color: '#16A34A' },
    { name: 'Medium', value: summary.solvedMedium, color: '#D97706' },
    { name: 'Hard', value: summary.solvedHard, color: '#DC2626' }
  ];

  const weeklyTotal = activity.reduce((acc, curr) => acc + curr.count, 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-28" count={4} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <div className="pb-6 border-b border-[#E2E8F0]">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Progress Tracker
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Detailed analytics across difficulty distribution, streaks, velocity, and company readiness.
          </p>
        </div>
        <EmptyState
          icon={TrendingUp}
          title="Sign in to track your personal progress"
          description="Create a free account or use the Demo Candidate login to save solved questions, maintain streaks, and measure company readiness."
          actionLabel="Go to Sign In"
          onAction={() => navigate('/')}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#172033]">Failed to load progress metrics</h2>
          <p className="text-xs text-[#64748B] mt-1">{error}</p>
        </div>
        <Button variant="primary" size="sm" onClick={fetchProgress} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Progress Tracker
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Detailed analytics across difficulty distribution, streaks, velocity, and company readiness.
          </p>
        </div>

        <Link to="/questions">
          <Button variant="primary" size="sm" leftIcon={<Code2 className="w-4 h-4" />}>
            Practice Questions
          </Button>
        </Link>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Solved</span>
            <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#172033] tracking-tight">
              {summary.totalSolved}
            </span>
            <span className="text-xs text-[#64748B] ml-2">problems</span>
          </div>
          <span className="text-xs text-[#64748B]">
            {summary.overallCompletionRate}% of {summary.totalQuestions.toLocaleString()} problems
          </span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Daily Streak</span>
            <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#D97706] tracking-tight">
              {summary.streak}
            </span>
            <span className="text-xs text-[#64748B] ml-2">days active</span>
          </div>
          <span className="text-xs text-[#64748B]">Continuous daily momentum</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Attempted</span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#2563EB] tracking-tight">
              {summary.attemptedCount}
            </span>
            <span className="text-xs text-[#64748B] ml-2">in-progress</span>
          </div>
          <span className="text-xs text-[#64748B]">Active interview problems</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Revision Flagged</span>
            <div className="w-8 h-8 rounded-lg bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#DC2626] tracking-tight">
              {summary.revisionCount}
            </span>
            <span className="text-xs text-[#64748B] ml-2">problems</span>
          </div>
          <span className="text-xs text-[#64748B]">Saved for weekly revision</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Difficulty Distribution Donut Chart */}
        <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Difficulty Distribution</h3>
            <p className="text-xs text-[#64748B]">Breakdown of solved questions by complexity</p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.totalSolved > 0 ? difficultyData : [{ name: 'No Solved Problems', value: 1, color: '#E2E8F0' }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={summary.totalSolved > 0 ? 4 : 0}
                  dataKey="value"
                >
                  {(summary.totalSolved > 0 ? difficultyData : [{ color: '#E2E8F0' }]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="p-2 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0]">
              <span className="block text-sm font-bold text-[#15803D]">{summary.solvedEasy}</span>
              <span className="text-[11px] text-[#15803D] font-medium">Easy</span>
            </div>
            <div className="p-2 rounded-lg bg-[#FEF3C7] border border-[#FDE68A]">
              <span className="block text-sm font-bold text-[#B45309]">{summary.solvedMedium}</span>
              <span className="text-[11px] text-[#B45309] font-medium">Medium</span>
            </div>
            <div className="p-2 rounded-lg bg-[#FEE2E2] border border-[#FECACA]">
              <span className="block text-sm font-bold text-[#B91C1C]">{summary.solvedHard}</span>
              <span className="text-[11px] text-[#B91C1C] font-medium">Hard</span>
            </div>
          </div>
        </div>

        {/* 7-Day Velocity Chart */}
        <div className="lg:col-span-2 p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Daily Solving Velocity</h3>
              <p className="text-xs text-[#64748B]">Problems solved per day over the last 7 days</p>
            </div>
            <span className="text-xs font-bold text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded-md">
              {weeklyTotal} solved this week
            </span>
          </div>

          <div className="h-56 w-full pt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                  }}
                  cursor={{ fill: '#F8FAFC' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} minPointSize={4}>
                  {activity.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.count > 0 ? '#2563EB' : '#E2E8F0'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {weeklyTotal === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-6">
                <div className="px-3.5 py-2 rounded-lg bg-[#F8FAFC]/95 border border-[#E2E8F0] text-center shadow-sm">
                  <p className="text-xs font-semibold text-[#172033]">No solves recorded in the last 7 days</p>
                  <p className="text-[11px] text-[#64748B]">Start solving questions to track weekly momentum.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Company Readiness Leaderboard */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Company Readiness Leaderboard</h3>
            <p className="text-xs text-[#64748B]">Your preparation coverage across top tech company question banks</p>
          </div>
          <Link to="/companies" className="text-xs text-[#2563EB] font-bold hover:underline">
            Explore All 659 Companies →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {companyProgress.map((comp) => {
            const rawPct = comp.total > 0 ? (comp.solved / comp.total) * 100 : 0;
            const displayPct = comp.solved > 0 && comp.percentage === 0 ? '<1%' : `${comp.percentage}%`;
            const barWidth = comp.solved > 0 ? Math.max(4, rawPct) : 0;

            return (
              <Link
                key={comp.id}
                to={`/companies/${comp.slug}`}
                className="group p-3.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#142B52] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    {comp.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#172033] group-hover:text-[#2563EB] transition-colors">
                      {comp.name}
                    </h4>
                    <span className="text-[11px] text-[#64748B]">
                      {comp.solved} of {comp.total} solved
                    </span>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-sm font-bold font-mono text-[#172033]">
                    {displayPct}
                  </span>
                  <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, barWidth)}%` }}
                      className="h-full bg-[#2563EB] rounded-full"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
