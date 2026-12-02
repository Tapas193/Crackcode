import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid
} from 'recharts';
import {
  CheckCircle2,
  Flame,
  Layers,
  Building2,
  Bookmark,
  CalendarRange,
  ArrowRight,
  ExternalLink,
  Target,
  Compass,
  Code2,
  AlertCircle,
  RefreshCw,
  Clock
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { useAuthStore } from '../stores/authStore.js';
import { ProgressSummary, ActivityDay, CompanyProgress, PreparationPlan } from '../types/index.js';
import { DifficultyBadge } from '../components/ui/DifficultyBadge.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { Button } from '../components/ui/Button.js';

export const DashboardPage: React.FC = () => {
  const { isAuthenticated, isGuest } = useAuthStore();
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
  const [recentPracticed, setRecentPracticed] = useState<any[]>([]);
  const [activePlan, setActivePlan] = useState<PreparationPlan | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [isAuthenticated, isGuest]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isAuthenticated) {
        const [progressRes, plansRes] = await Promise.all([
          api.get('/progress'),
          api.get('/plans')
        ]);

        if (progressRes.data.summary) {
          setSummary(progressRes.data.summary);
          setActivity(progressRes.data.activity || []);
          setCompanyProgress(progressRes.data.companyProgress || []);
          setRecentPracticed(progressRes.data.recentPracticed || []);
        }

        const plans = plansRes.data.plans || [];
        if (plans.length > 0) {
          const active = plans.find((p: any) => p.status === 'ACTIVE') || plans[0];
          // Fetch full plan details to display today's tasks
          try {
            const detailRes = await api.get(`/plans/${active.id}`);
            setActivePlan(detailRes.data.plan || active);
          } catch {
            setActivePlan(active);
          }
        } else {
          setActivePlan(null);
        }
      } else {
        // Guest mode preview — use public endpoints cleanly without hitting admin routes
        const [compRes, qRes] = await Promise.all([
          api.get('/companies?limit=6&sortBy=totalQuestions&order=desc'),
          api.get('/questions?limit=1')
        ]);

        if (!Array.isArray(compRes.data?.data)) {
          throw new Error('Backend API is currently unavailable.');
        }

        setSummary((prev) => ({
          ...prev,
          totalCompanies: compRes.data?.pagination?.total ?? 659,
          totalQuestions: qRes.data?.pagination?.total ?? 3399
        }));

        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const emptyActivity: ActivityDay[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          emptyActivity.push({
            date: d.toISOString().split('T')[0],
            day: daysOfWeek[d.getDay()],
            count: 0
          });
        }
        setActivity(emptyActivity);

        setCompanyProgress(
          (compRes.data.data || []).map((c: any) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            category: c.category,
            total: c.totalQuestions,
            solved: 0,
            percentage: 0
          }))
        );
      }
    } catch (err: any) {
      console.error('Error loading dashboard data:', err);
      setError(getErrorMessage(err, 'Unable to load dashboard workspace data. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const remainingQuestions = Math.max(0, summary.totalQuestions - summary.totalSolved);
  const weeklyTotal = activity.reduce((acc, curr) => acc + curr.count, 0);

  // Determine today's tasks from active plan
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayPlanDay =
    activePlan?.days?.find((d) => d.scheduledDate.startsWith(todayDateStr)) ||
    activePlan?.days?.find((d) => d.tasks.some((t) => t.status !== 'COMPLETED')) ||
    activePlan?.days?.[0];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center pb-6 border-b border-[#E2E8F0]">
          <div className="space-y-2">
            <Skeleton className="w-48 h-7" />
            <Skeleton className="w-72 h-4" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="w-28 h-9" />
            <Skeleton className="w-32 h-9" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28" count={4} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72 lg:col-span-2" />
        </div>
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
          <h2 className="text-base font-bold text-[#172033]">Failed to load dashboard</h2>
          <p className="text-xs text-[#64748B] mt-1">{error}</p>
        </div>
        <Button variant="primary" size="sm" onClick={fetchDashboardData} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Welcome back!
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Your next interview starts with today’s practice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/planner">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<CalendarRange className="w-4 h-4" />}
            >
              Preparation Plan
            </Button>
          </Link>
          <Link to="/companies">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Building2 className="w-4 h-4 text-[#2563EB]" />}
            >
              Explore Companies
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Primary Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Questions Solved */}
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
          <div className="flex items-center gap-2 text-xs font-medium pt-1 text-[#64748B]">
            <span className="text-[#15803D]">{summary.solvedEasy} Easy</span>
            <span>•</span>
            <span className="text-[#B45309]">{summary.solvedMedium} Med</span>
            <span>•</span>
            <span className="text-[#B91C1C]">{summary.solvedHard} Hard</span>
          </div>
        </div>

        {/* Questions Remaining */}
        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Remaining</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#64748B] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#172033] tracking-tight">
              {remainingQuestions.toLocaleString()}
            </span>
            <span className="text-xs text-[#64748B] ml-2">problems</span>
          </div>
          <p className="text-xs text-[#64748B]">
            From {summary.totalQuestions.toLocaleString()} company-verified problems
          </p>
        </div>

        {/* Current Streak */}
        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Streak</span>
            <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#D97706] tracking-tight">
              {summary.streak}
            </span>
            <span className="text-xs text-[#64748B] ml-2">day streak</span>
          </div>
          <p className="text-xs text-[#64748B]">
            {summary.streak > 0 ? 'Consistent daily practice keeps memory sharp' : 'Solve a problem today to start your streak'}
          </p>
        </div>

        {/* Overall Progress */}
        <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-semibold uppercase tracking-wider">Overall Progress</span>
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-extrabold text-[#2563EB] tracking-tight">
              {summary.overallCompletionRate}%
            </span>
            <span className="text-xs text-[#64748B] ml-2">coverage</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
              style={{
                width: `${summary.totalSolved > 0 ? Math.max(2, parseFloat(summary.overallCompletionRate) || 0) : 0}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Preparation Section: Active Plan & Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preparation Plan Card */}
        <div className="p-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#142B52] flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#2563EB]" />
                <span>Active Preparation Plan</span>
              </span>
              {activePlan && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0] font-bold">
                  {activePlan.status}
                </span>
              )}
            </div>

            {activePlan ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#142B52] text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {activePlan.company?.name ? activePlan.company.name.slice(0, 2).toUpperCase() : 'CO'}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#172033] truncate">
                      {activePlan.company?.name}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {activePlan.duration.replace(/_/g, ' ')} • {activePlan.questionsPerDay} problems/day
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#64748B]">Preparation Completion</span>
                    <span className="text-[#2563EB] font-bold">{activePlan.completionRate}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${activePlan.completedTasks > 0 ? Math.max(3, activePlan.completionRate) : 0}%`
                      }}
                      className="h-full bg-[#2563EB] rounded-full transition-all"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[#64748B]">
                    <span>{activePlan.completedTasks} completed</span>
                    <span>{activePlan.totalTasks - activePlan.completedTasks} remaining</span>
                  </div>
                </div>

                {/* Today's Tasks Preview */}
                {todayPlanDay && todayPlanDay.tasks.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#142B52]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#2563EB]" />
                        Today’s Tasks (Day {todayPlanDay.dayNumber})
                      </span>
                      <span className="text-[#64748B] font-normal">
                        {todayPlanDay.tasks.filter((t) => t.status === 'COMPLETED').length}/{todayPlanDay.tasks.length} done
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {todayPlanDay.tasks.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                        >
                          <span
                            className={`truncate font-medium ${
                              task.status === 'COMPLETED' ? 'line-through text-[#64748B]' : 'text-[#172033]'
                            }`}
                          >
                            {task.title}
                          </span>
                          {task.question && (
                            <a
                              href={task.question.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] font-bold text-[#2563EB] hover:underline shrink-0"
                            >
                              Solve →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                  <Compass className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#172033]">No Active Preparation Plan</h3>
                <p className="text-xs text-[#64748B] max-w-xs mx-auto">
                  Choose your dream company and generate a structured 30-day or 3-month roadmap.
                </p>
              </div>
            )}
          </div>

          <div>
            <Link to={activePlan ? `/planner?id=${activePlan.id}` : '/planner'}>
              <Button
                variant="primary"
                className="w-full"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {activePlan ? 'Continue Preparation' : 'Create Preparation Plan'}
              </Button>
            </Link>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 p-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Weekly Practice Activity</h3>
              <p className="text-xs text-[#64748B]">Number of problems practiced per day this week</p>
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
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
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
                  <p className="text-[11px] text-[#64748B]">Mark a problem as Solved to visualize your daily velocity.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Sections: Recommended Companies + Recently Solved Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recommended Companies */}
        <div className="p-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Recommended Companies</h3>
              <p className="text-xs text-[#64748B]">Popular interview preparation question sets</p>
            </div>
            <Link to="/companies" className="text-xs text-[#2563EB] font-bold hover:underline">
              View All 659 →
            </Link>
          </div>

          <div className="space-y-2.5">
            {companyProgress.slice(0, 5).map((comp) => {
              const rawPct = comp.total > 0 ? (comp.solved / comp.total) * 100 : 0;
              const displayPct =
                comp.solved > 0 && comp.percentage === 0 ? '<1%' : `${comp.percentage}%`;
              const barWidth = comp.solved > 0 ? Math.max(4, rawPct) : 0;

              return (
                <Link
                  key={comp.id}
                  to={`/companies/${comp.slug}`}
                  className="group flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#142B52] text-white flex items-center justify-center font-bold text-xs">
                      {comp.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-[#172033] group-hover:text-[#2563EB] transition-colors">
                        {comp.name}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        {comp.solved} of {comp.total} solved
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
                      <div
                        style={{ width: `${Math.min(100, barWidth)}%` }}
                        className="h-full bg-[#2563EB] rounded-full"
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#172033] w-10 text-right">
                      {displayPct}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recently Solved Questions */}
        <div className="p-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Recently Practiced</h3>
              <p className="text-xs text-[#64748B]">Problems you recently solved or attempted</p>
            </div>
            <Link to="/questions" className="text-xs text-[#2563EB] font-bold hover:underline">
              Browse All →
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentPracticed.slice(0, 5).map((rec) => (
              <div
                key={rec.questionId}
                className="flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="space-y-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#64748B]">#{rec.externalId}</span>
                    <a
                      href={rec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-[#172033] hover:text-[#2563EB] transition-colors inline-flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{rec.title}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={rec.difficulty} size="sm" />
                    <span className="text-[10px] text-[#64748B]">
                      {new Date(rec.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <StatusBadge status={rec.status} />
              </div>
            ))}

            {recentPracticed.length === 0 && (
              <div className="py-10 text-center text-xs text-[#64748B]">
                No recent activity yet. Choose a company above and start solving questions!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="p-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-[#172033]">Quick Navigation</h4>
          <p className="text-xs text-[#64748B]">Jump directly into interview preparation modules</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/companies">
            <Button variant="outline" size="sm" leftIcon={<Building2 className="w-3.5 h-3.5" />}>
              Companies ({summary.totalCompanies})
            </Button>
          </Link>
          <Link to="/questions">
            <Button variant="outline" size="sm" leftIcon={<Code2 className="w-3.5 h-3.5" />}>
              All Questions ({summary.totalQuestions.toLocaleString()})
            </Button>
          </Link>
          <Link to="/bookmarks">
            <Button variant="outline" size="sm" leftIcon={<Bookmark className="w-3.5 h-3.5" />}>
              Saved Bookmarks ({summary.bookmarkedCount})
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
