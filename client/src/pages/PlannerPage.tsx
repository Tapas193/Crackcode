import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  CalendarRange,
  Clock,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { PreparationPlan } from '../types/index.js';
import { useAuthStore } from '../stores/authStore.js';
import { DifficultyBadge } from '../components/ui/DifficultyBadge.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { EmptyState } from '../components/ui/EmptyState.js';
import { Button } from '../components/ui/Button.js';

export const PlannerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const planIdParam = searchParams.get('id');
  const companyParam = searchParams.get('company');

  // Read saved study preferences if available
  const savedPrefs = (() => {
    try {
      const raw = localStorage.getItem('crackcode_prefs');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  // Form State
  const [targetCompanySlug, setTargetCompanySlug] = useState(companyParam || 'google');
  const [duration, setDuration] = useState<'THIRTY_DAYS' | 'THREE_MONTHS' | 'SIX_MONTHS'>('THIRTY_DAYS');
  const [dailyHours, setDailyHours] = useState<number>(parseInt(savedPrefs.dailyHours, 10) || 2);
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    savedPrefs.preferredSkill || 'Intermediate'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(!!companyParam);

  // Active Plan State
  const [activePlan, setActivePlan] = useState<PreparationPlan | null>(null);
  const [allPlans, setAllPlans] = useState<PreparationPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState(false);
  const [dayFilter, setDayFilter] = useState<'ALL' | 'PENDING' | 'SPECIAL' | 'COMPLETED'>('ALL');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Companies for selection
  const [topCompanies, setTopCompanies] = useState<{ name: string; slug: string }[]>([]);

  useEffect(() => {
    if (companyParam) {
      setTargetCompanySlug(companyParam);
      setShowCreateForm(true);
    }
  }, [companyParam]);

  useEffect(() => {
    // Load top 100 companies and guarantee URL companyParam is included if outside top 100
    const loadCompanies = async () => {
      try {
        const res = await api.get('/companies?limit=100&sortBy=totalQuestions&order=desc');
        const list: { name: string; slug: string }[] = (res.data.data || []).map((c: any) => ({
          name: c.name,
          slug: c.slug
        }));

        if (companyParam && !list.some((c) => c.slug === companyParam)) {
          try {
            const singleRes = await api.get(`/companies/${companyParam}`);
            if (singleRes.data.company) {
              list.unshift({
                name: singleRes.data.company.name,
                slug: singleRes.data.company.slug
              });
            }
          } catch {
            // ignore missing slug
          }
        }

        setTopCompanies(list);
      } catch {
        // ignore
      }
    };

    loadCompanies();
  }, [companyParam]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPlans();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, planIdParam]);

  const fetchPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/plans');
      const plans: PreparationPlan[] = res.data.plans || [];
      setAllPlans(plans);

      let targetId = planIdParam;
      if (!targetId && plans.length > 0) {
        targetId = plans[0].id;
      }

      if (targetId) {
        const detailRes = await api.get(`/plans/${targetId}`);
        setActivePlan(detailRes.data.plan);
      } else {
        setActivePlan(null);
      }
    } catch (err: any) {
      console.error('Error fetching plans:', err);
      setError(getErrorMessage(err, 'Failed to load preparation roadmaps.'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setNotification({
        type: 'error',
        message: 'Please sign in with your account to save and track personalized preparation roadmaps.'
      });
      return;
    }

    setIsGenerating(true);
    setNotification(null);
    try {
      const res = await api.post('/plans', {
        companySlug: targetCompanySlug,
        duration,
        dailyHours,
        questionsPerDay: Math.min(4, Math.max(1, dailyHours)),
        skillLevel
      });

      const newPlan = res.data.plan;
      setSearchParams({ id: newPlan.id });
      setShowCreateForm(false);
      setNotification({
        type: 'success',
        message: `Generated custom ${duration.replace(/_/g, ' ')} curriculum for ${newPlan.company.name}!`
      });
      await fetchPlans();
    } catch (err: any) {
      setNotification({
        type: 'error',
        message: `Failed to create plan: ${getErrorMessage(err, 'Please try again.')}`
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: string) => {
    if (!activePlan) return;
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';

    try {
      await api.patch(`/plans/${activePlan.id}/tasks/${taskId}`, {
        status: nextStatus
      });

      setActivePlan((prev) => {
        if (!prev || !prev.days) return prev;
        const updatedDays = prev.days.map((day) => ({
          ...day,
          tasks: day.tasks.map((task) =>
            task.id === taskId ? { ...task, status: nextStatus as any } : task
          )
        }));

        const total = prev.totalTasks;
        const completed = updatedDays
          .flatMap((d) => d.tasks)
          .filter((t) => t.status === 'COMPLETED').length;

        return {
          ...prev,
          days: updatedDays,
          completedTasks: completed,
          completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
      });
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleRescheduleOverdue = async () => {
    if (!activePlan) return;
    setRescheduling(true);
    setNotification(null);
    try {
      const res = await api.post(`/plans/${activePlan.id}/reschedule-overdue`);
      setNotification({ type: 'success', message: res.data.message });
      const detailRes = await api.get(`/plans/${activePlan.id}`);
      setActivePlan(detailRes.data.plan);
    } catch (err: any) {
      setNotification({
        type: 'error',
        message: getErrorMessage(err, 'Failed to reschedule overdue tasks.')
      });
    } finally {
      setRescheduling(false);
    }
  };

  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayDay =
    activePlan?.days?.find((d) => d.scheduledDate.startsWith(todayDateStr)) ||
    activePlan?.days?.find((d) => d.tasks.some((t) => t.status !== 'COMPLETED')) ||
    activePlan?.days?.[0];

  const overdueDaysCount = (activePlan?.days || []).filter((d) => {
    const dayDate = d.scheduledDate.split('T')[0];
    return dayDate < todayDateStr && d.tasks.some((t) => t.status === 'PENDING');
  }).length;

  const filteredDays = (activePlan?.days || []).filter((day) => {
    const isRevisionOrMock = day.tasks.some(
      (t) => t.taskType === 'REVISION' || t.taskType === 'MOCK_INTERVIEW'
    );
    const allDone = day.tasks.length > 0 && day.tasks.every((t) => t.status === 'COMPLETED');
    if (dayFilter === 'PENDING') return !allDone;
    if (dayFilter === 'SPECIAL') return isRevisionOrMock;
    if (dayFilter === 'COMPLETED') return allDone;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Preparation Planner
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Personalized DSA roadmaps with realistic daily schedules, weekly revision checkpoints, and mock interviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {allPlans.length > 0 && (
            <select
              value={activePlan?.id || ''}
              onChange={(e) => setSearchParams({ id: e.target.value })}
              className="px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-semibold focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] shadow-sm"
            >
              {allPlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.company.name} ({p.duration.replace(/_/g, ' ')})
                </option>
              ))}
            </select>
          )}

          <Button
            variant={showCreateForm ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => setShowCreateForm(!showCreateForm)}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            {showCreateForm ? 'Hide Form' : 'New Roadmap'}
          </Button>
        </div>
      </div>

      {/* Notification banner */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
              : 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
          }`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold hover:opacity-75 ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Plan Creator Form */}
      {showCreateForm && (
        <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-bold text-[#142B52]">
              Generate Company Preparation Roadmap
            </h2>
          </div>

          <form onSubmit={handleCreatePlan} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Target Company <span className="text-[#2563EB]">*</span>
              </label>
              <select
                value={targetCompanySlug}
                onChange={(e) => setTargetCompanySlug(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                {topCompanies.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Duration Curriculum
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="THIRTY_DAYS">30-Day Sprint (High-yield)</option>
                <option value="THREE_MONTHS">3-Month Mastery (Recommended)</option>
                <option value="SIX_MONTHS">6-Month Comprehensive</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Daily Study Hours
              </label>
              <select
                value={dailyHours}
                onChange={(e) => setDailyHours(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value={1}>1 Hour / day (1-2 questions)</option>
                <option value={2}>2 Hours / day (2-3 questions)</option>
                <option value={3}>3 Hours / day (3-4 questions)</option>
                <option value={4}>4+ Hours / day (Intensive)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033]">
                Starting Skill Level
              </label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="Beginner">Beginner (Fundamentals first)</option>
                <option value="Intermediate">Intermediate (Standard interview)</option>
                <option value="Advanced">Advanced (Hard & Quant focus)</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isGenerating}
                leftIcon={<Sparkles className="w-4 h-4" />}
              >
                Generate Plan
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Active Plan Overview */}
      {!isAuthenticated ? (
        <EmptyState
          icon={CalendarRange}
          title="Sign in to create your preparation plan"
          description="Generate personalized 30-day sprints, 3-month mastery tracks, or 6-month roadmaps for any company."
          actionLabel="Go to Sign In"
          onAction={() => navigate('/')}
        />
      ) : error ? (
        <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Unable to load preparation plans</h3>
            <p className="text-xs text-[#64748B] mt-1">{error}</p>
          </div>
          <Button variant="primary" size="sm" onClick={fetchPlans} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="space-y-6">
          <Skeleton className="h-44 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-64" count={6} />
          </div>
        </div>
      ) : activePlan ? (
        <div className="space-y-6">
          {/* Active Plan Header Card */}
          <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#142B52] text-white flex items-center justify-center font-bold text-lg font-mono shrink-0">
                {activePlan.company.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold text-[#172033]">
                    {activePlan.company.name} Interview Roadmap
                  </h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] font-bold border border-[#BBF7D0]">
                    {activePlan.status}
                  </span>
                  {overdueDaysCount > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-bold border border-[#FECACA] inline-flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      {overdueDaysCount} overdue {overdueDaysCount === 1 ? 'day' : 'days'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {activePlan.duration.replace(/_/g, ' ')} • {activePlan.questionsPerDay} problems/day • {activePlan.skillLevel} Level
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRescheduleOverdue}
                isLoading={rescheduling}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reschedule Overdue Tasks
              </Button>

              <div className="text-right">
                <span className="block text-2xl font-extrabold font-mono text-[#2563EB]">
                  {activePlan.completionRate}%
                </span>
                <span className="text-xs text-[#64748B] font-medium">
                  {activePlan.completedTasks} of {activePlan.totalTasks} Done
                </span>
              </div>
            </div>
          </div>

          {/* Today's Tasks Callout Box */}
          {todayDay && (
            <div className="p-5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="text-sm font-bold text-[#172033]">
                    Up Next / Today’s Assignment (Day {todayDay.dayNumber})
                  </h3>
                </div>
                <span className="text-xs font-mono font-medium text-[#2563EB]">
                  {new Date(todayDay.scheduledDate).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {todayDay.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 bg-white rounded-lg border border-[#E2E8F0] shadow-sm space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-xs font-bold line-clamp-1 ${
                            task.status === 'COMPLETED' ? 'line-through text-[#64748B]' : 'text-[#172033]'
                          }`}
                        >
                          {task.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id, task.status)}
                          className={`p-1 rounded transition-colors ${
                            task.status === 'COMPLETED'
                              ? 'text-[#16A34A] bg-[#DCFCE7]'
                              : 'text-slate-400 hover:text-[#172033]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                      {task.question && (
                        <div className="pt-1">
                          <DifficultyBadge difficulty={task.question.difficulty} size="sm" />
                        </div>
                      )}
                    </div>

                    {task.question && (
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <a
                          href={task.question.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Solve Problem</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daily Schedule Timeline Grid */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#142B52] flex items-center gap-2">
                <CalendarRange className="w-4 h-4 text-[#2563EB]" />
                <span>Full Roadmap Curriculum</span>
              </h3>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {[
                  { id: 'ALL', label: 'All Days' },
                  { id: 'PENDING', label: 'Pending' },
                  { id: 'SPECIAL', label: 'Revisions & Mocks' },
                  { id: 'COMPLETED', label: 'Completed' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDayFilter(tab.id as any)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                      dayFilter === tab.id
                        ? 'bg-white text-[#142B52] shadow-sm'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDays.map((day) => {
                const isRevision = day.tasks.some((t) => t.taskType === 'REVISION');
                const isMock = day.tasks.some((t) => t.taskType === 'MOCK_INTERVIEW');
                const allDone = day.tasks.length > 0 && day.tasks.every((t) => t.status === 'COMPLETED');
                const dayDate = day.scheduledDate.split('T')[0];
                const isOverdue = dayDate < todayDateStr && !allDone;

                let badge = {
                  label: 'PRACTICE',
                  bg: 'bg-blue-50 text-blue-700 border-blue-200'
                };
                if (isMock) {
                  badge = { label: 'MOCK INTERVIEW', bg: 'bg-purple-50 text-purple-700 border-purple-200' };
                } else if (isRevision) {
                  badge = { label: 'WEEKLY REVISION', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
                }

                return (
                  <div
                    key={day.dayNumber}
                    className={`p-4 rounded-xl border transition-all bg-white shadow-sm flex flex-col justify-between space-y-3 ${
                      isOverdue
                        ? 'border-[#FECACA]'
                        : allDone
                        ? 'bg-slate-50/70 border-slate-200'
                        : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-[#142B52]">
                            DAY {day.dayNumber}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.bg}`}>
                            {badge.label}
                          </span>
                          {isOverdue && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]">
                              OVERDUE
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#64748B] font-mono shrink-0">
                          {new Date(day.scheduledDate).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      {/* Tasks under Day */}
                      <div className="space-y-2">
                        {day.tasks.map((task) => (
                          <div
                            key={task.id}
                            className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-xs font-semibold leading-tight ${
                                  task.status === 'COMPLETED' ? 'line-through text-[#64748B]' : 'text-[#172033]'
                                }`}
                              >
                                {task.title}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleToggleTask(task.id, task.status)}
                                className={`p-1 rounded transition-colors shrink-0 ${
                                  task.status === 'COMPLETED'
                                    ? 'text-[#16A34A] bg-[#DCFCE7]'
                                    : 'text-slate-400 hover:text-[#172033]'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                              </button>
                            </div>

                            {task.question && (
                              <div className="flex items-center justify-between pt-1">
                                <DifficultyBadge difficulty={task.question.difficulty} size="sm" />
                                <a
                                  href={task.question.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#2563EB] hover:underline font-bold inline-flex items-center gap-0.5"
                                >
                                  <span>LeetCode</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CalendarRange}
          title="No preparation plan yet"
          description="Choose your dream company and generate a custom 30-day, 3-month, or 6-month interview roadmap."
          actionLabel="Create Your First Roadmap"
          onAction={() => setShowCreateForm(true)}
        />
      )}
    </div>
  );
};
