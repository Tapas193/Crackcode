import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  Clock,
  Search,
  ExternalLink,
  Bookmark,
  FileEdit,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { Company, Question, Pagination } from '../types/index.js';
import { useAuthStore } from '../stores/authStore.js';
import { useProgressStore } from '../stores/progressStore.js';
import { DifficultyBadge } from '../components/ui/DifficultyBadge.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { NotesModal } from '../components/ui/NotesModal.js';
import { CodeforcesSuggestModal } from '../components/ui/CodeforcesSuggestModal.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { EmptyState } from '../components/ui/EmptyState.js';
import { Button } from '../components/ui/Button.js';

export const CompanyDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { statusMap, bookmarkMap, notesMap, revisionMap, setStatus, toggleBookmark, updateNotes, registerInitial } =
    useProgressStore();

  const [company, setCompany] = useState<Company | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guestNotice, setGuestNotice] = useState<string | null>(null);

  // Time Period Tabs
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');

  // Filters & Sorting
  const [difficulty, setDifficulty] = useState<string>('All');
  const [minFreq, setMinFreq] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('frequency');
  const [order, setOrder] = useState<string>('desc');
  const [page, setPage] = useState<number>(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 1
  });

  // Modals
  const [activeNotesModal, setActiveNotesModal] = useState<Question | null>(null);
  const [activeCfModal, setActiveCfModal] = useState<Question | null>(null);

  const periods = [
    { id: 'thirty-days', label: 'Last 30 Days' },
    { id: 'three-months', label: 'Last 3 Months' },
    { id: 'six-months', label: 'Last 6 Months' },
    { id: 'more-than-six-months', label: 'Last 1 Year' },
    { id: 'all', label: 'All Questions' }
  ];

  const fetchCompanyOverview = () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    api
      .get(`/companies/${slug}`)
      .then((res) => {
        setCompany(res.data.company);
      })
      .catch((err) => {
        console.error('Error fetching company overview:', err);
        setError(getErrorMessage(err, 'Failed to load company overview.'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCompanyOverview();
  }, [slug, isAuthenticated]);

  useEffect(() => {
    if (!slug) return;
    fetchQuestions();
  }, [slug, selectedPeriod, difficulty, minFreq, statusFilter, search, sortBy, order, page, isAuthenticated]);

  const fetchQuestions = async () => {
    setTableLoading(true);
    try {
      const params = new URLSearchParams({
        period: selectedPeriod,
        page: page.toString(),
        limit: '30',
        sortBy,
        order
      });

      if (difficulty !== 'All') params.append('difficulty', difficulty);
      if (minFreq > 0) params.append('minFreq', minFreq.toString());
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/companies/${slug}/questions?${params.toString()}`);
      if (!Array.isArray(res.data?.data)) {
        throw new Error('Unexpected response from server.');
      }
      const qs: Question[] = res.data.data;
      setQuestions(qs);
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }

      registerInitial(
        qs.map((q) => ({
          id: q.id,
          status: q.status,
          isBookmarked: q.isBookmarked,
          needsRevision: q.needsRevision,
          notes: q.notes
        }))
      );
    } catch (err) {
      console.error('Error fetching company questions:', err);
    } finally {
      setTableLoading(false);
    }
  };

  const requireAuthPrompt = (actionName: string): boolean => {
    if (!isAuthenticated) {
      setGuestNotice(`Sign in with an account or Demo Candidate to ${actionName}.`);
      return false;
    }
    return true;
  };

  const handleStatusCycle = (q: Question) => {
    if (!requireAuthPrompt('save solving status')) return;
    const current = statusMap[q.id] || q.status || 'UNSOLVED';
    let next: 'SOLVED' | 'ATTEMPTED' | 'UNSOLVED' = 'ATTEMPTED';
    if (current === 'UNSOLVED') next = 'ATTEMPTED';
    else if (current === 'ATTEMPTED') next = 'SOLVED';
    else next = 'UNSOLVED';

    setStatus(q.id, next);
  };

  if (loading && !company) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
        <div>
          <h2 className="text-base font-bold text-[#172033]">Unable to load company details</h2>
          <p className="text-xs text-[#64748B] mt-1">{error}</p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" size="sm" onClick={fetchCompanyOverview} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/companies')}>
            Back to Companies
          </Button>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <EmptyState
        icon={Building2}
        title="Company not found"
        description="We couldn't locate this company in our catalog. Check the slug or browse all companies."
        actionLabel="Back to Company Directory"
        onAction={() => navigate('/companies')}
      />
    );
  }

  const solvedCount = company.userStats?.solvedCount || 0;
  const completionRate = company.userStats?.completionRate || 0;
  const rawPct = company.totalQuestions > 0 ? (solvedCount / company.totalQuestions) * 100 : 0;
  const completionLabel = solvedCount > 0 && completionRate === 0 ? '<1%' : `${completionRate}%`;
  const barWidth = solvedCount > 0 ? Math.max(4, rawPct) : 0;

  return (
    <div className="space-y-6">
      {guestNotice && (
        <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#1D4ED8] flex items-center justify-between gap-4">
          <span>{guestNotice}</span>
          <button
            type="button"
            onClick={() => setGuestNotice(null)}
            className="font-bold hover:opacity-75"
          >
            ✕
          </button>
        </div>
      )}

      {/* Company Header Banner */}
      <div className="p-6 sm:p-7 bg-white border border-[#E2E8F0] rounded-xl shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#142B52] text-white flex items-center justify-center font-bold text-xl font-mono shadow-sm shrink-0">
              {company.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172033] tracking-tight">
                  {company.name}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 border border-[#E2E8F0] text-[#64748B] font-semibold">
                  {company.category}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                <strong className="text-[#172033] font-semibold">{company.totalQuestions}</strong> verified technical interview questions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to={`/planner?company=${company.slug}`}>
              <Button
                variant="primary"
                size="md"
                leftIcon={<CalendarCheck className="w-4 h-4" />}
              >
                Start Preparation Plan
              </Button>
            </Link>
          </div>
        </div>

        {/* Company Statistics & Difficulty Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E2E8F0]">
          <div className="space-y-0.5">
            <span className="text-xs text-[#64748B] font-medium">Total Questions</span>
            <p className="text-xl font-bold font-mono text-[#142B52]">{company.totalQuestions}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-[#64748B] font-medium">Difficulty Distribution</span>
            <div className="flex items-center gap-2 text-xs font-semibold pt-1">
              <span className="text-[#15803D]">{company.easyCount}E</span>
              <span className="text-slate-300">•</span>
              <span className="text-[#B45309]">{company.mediumCount}M</span>
              <span className="text-slate-300">•</span>
              <span className="text-[#B91C1C]">{company.hardCount}H</span>
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-[#64748B] font-medium">Your Solved</span>
            <p className="text-xl font-bold font-mono text-[#2563EB]">{solvedCount}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-[#64748B] font-medium">Company Readiness</span>
            <div className="flex items-center gap-2 pt-0.5">
              <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2563EB] rounded-full"
                  style={{ width: `${Math.min(100, barWidth)}%` }}
                />
              </div>
              <span className="text-sm font-bold font-mono text-[#172033]">{completionLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recency Time-Period Tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Interview Recency Horizon</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {periods.map((p) => {
            const active = selectedPeriod === p.id;
            const count = company.periodCounts ? (company.periodCounts as any)[p.id] : undefined;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPeriod(p.id);
                  setPage(1);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-2 shadow-sm ${
                  active
                    ? 'bg-[#142B52] text-white border-[#142B52]'
                    : 'bg-white text-[#64748B] hover:text-[#172033] border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                <span>{p.label}</span>
                {count !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      active ? 'bg-[#1E3A66] text-white' : 'bg-slate-100 text-[#64748B]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search problem or #ID..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] placeholder-[#64748B] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={minFreq}
            onChange={(e) => {
              setMinFreq(parseFloat(e.target.value));
              setPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
          >
            <option value="0">All Frequencies</option>
            <option value="50">Freq ≥ 50%</option>
            <option value="75">Freq ≥ 75%</option>
            <option value="90">Freq ≥ 90% (Top Asked)</option>
          </select>

          {isAuthenticated && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="ALL">All Statuses</option>
              <option value="SOLVED">Solved</option>
              <option value="ATTEMPTED">Attempted</option>
              <option value="UNSOLVED">To Do</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B] font-medium">Sort by:</span>
          <select
            value={`${sortBy}-${order}`}
            onChange={(e) => {
              const [newSort, newOrder] = e.target.value.split('-');
              setSortBy(newSort);
              setOrder(newOrder);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
          >
            <option value="frequency-desc">Highest Frequency</option>
            <option value="frequency-asc">Lowest Frequency</option>
            <option value="acceptance-desc">Highest Acceptance Rate</option>
            <option value="acceptance-asc">Lowest Acceptance Rate</option>
            <option value="id-asc">Problem # (Asc)</option>
          </select>
        </div>
      </div>

      {/* Questions Table */}
      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-sm">
        {tableLoading ? (
          <div className="p-12 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-10 w-full" count={6} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#172033] border-b border-[#E2E8F0] font-bold">
                <tr>
                  <th className="px-4 py-3.5 w-14 text-center">Status</th>
                  <th className="px-4 py-3.5 w-20"># ID</th>
                  <th className="px-4 py-3.5">Problem Title</th>
                  <th className="px-4 py-3.5 w-28">Difficulty</th>
                  <th className="px-4 py-3.5 w-32">Acceptance</th>
                  <th className="px-4 py-3.5 w-36">Frequency</th>
                  <th className="px-4 py-3.5 w-36">Platforms</th>
                  <th className="px-4 py-3.5 w-24 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {questions.map((q) => {
                  const currentStatus = statusMap[q.id] || q.status || 'UNSOLVED';
                  const isBookmarked = bookmarkMap[q.id] !== undefined ? bookmarkMap[q.id] : q.isBookmarked;
                  const hasNotes = notesMap[q.id] !== undefined ? notesMap[q.id]?.length > 0 : !!q.notes;
                  const isRevision = revisionMap[q.id] !== undefined ? revisionMap[q.id] : q.needsRevision;

                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-[#F8FAFC] transition-colors group"
                    >
                      <td className="px-4 py-3 text-center">
                        <StatusBadge
                          status={currentStatus}
                          clickable={true}
                          onClick={() => handleStatusCycle(q)}
                        />
                      </td>

                      <td className="px-4 py-3 font-mono text-[#64748B] font-semibold">
                        #{q.externalId}
                      </td>

                      <td className="px-4 py-3 font-semibold text-[#172033]">
                        <div className="flex items-center gap-2">
                          <a
                            href={q.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#2563EB] transition-colors inline-flex items-center gap-1 group-hover:underline"
                          >
                            <span>{q.title}</span>
                            <ExternalLink className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>

                          {isRevision && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-50 text-rose-700 border border-rose-200">
                              REVISION
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <DifficultyBadge difficulty={q.difficulty} size="sm" />
                      </td>

                      <td className="px-4 py-3 font-mono text-[#64748B]">
                        {q.acceptanceRate}%
                      </td>

                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono font-semibold text-[#172033]">
                            <span>{q.frequency}%</span>
                          </div>
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${Math.min(100, q.frequency || 0)}%` }}
                              className="h-full bg-[#2563EB] rounded-full"
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={q.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open original LeetCode link"
                            className="px-2 py-1 rounded bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#B45309] font-mono font-bold text-[10px] transition-colors"
                          >
                            LC
                          </a>

                          {q.codeforcesMappings && q.codeforcesMappings.length > 0 ? (
                            <a
                              href={q.codeforcesMappings[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Verified Codeforces: ${q.codeforcesMappings[0].name || ''}`}
                              className="px-2 py-1 rounded bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-mono font-bold text-[10px] transition-colors"
                            >
                              CF
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (requireAuthPrompt('suggest a Codeforces mapping')) {
                                  setActiveCfModal(q);
                                }
                              }}
                              title="Suggest verified Codeforces equivalent"
                              className="px-1.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[#64748B] text-[10px] font-medium transition-colors"
                            >
                              +CF
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (requireAuthPrompt('bookmark questions')) {
                                toggleBookmark(q.id);
                              }
                            }}
                            title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isBookmarked
                                ? 'text-[#D97706] bg-[#FEF3C7]'
                                : 'text-slate-400 hover:text-[#172033] hover:bg-slate-100'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5 fill-current" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (requireAuthPrompt('save personal notes')) {
                                setActiveNotesModal(q);
                              }
                            }}
                            title="Add personal problem notes"
                            className={`p-1.5 rounded-lg transition-colors ${
                              hasNotes
                                ? 'text-[#2563EB] bg-[#EFF6FF]'
                                : 'text-slate-400 hover:text-[#172033] hover:bg-slate-100'
                            }`}
                          >
                            <FileEdit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {questions.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center text-[#64748B]">
                      No questions match the selected period and filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-6">
          <span className="text-xs text-[#64748B] font-medium">
            Showing {(pagination.page - 1) * pagination.limit + 1} -{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} questions
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={pagination.page <= 1}
              className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] hover:bg-slate-50 disabled:opacity-40 transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#172033] px-3">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={pagination.page >= pagination.totalPages}
              className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] hover:bg-slate-50 disabled:opacity-40 transition-colors shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {activeNotesModal && (
        <NotesModal
          isOpen={!!activeNotesModal}
          onClose={() => setActiveNotesModal(null)}
          questionTitle={activeNotesModal.title}
          questionExternalId={activeNotesModal.externalId}
          initialNotes={notesMap[activeNotesModal.id] ?? activeNotesModal.notes}
          initialNeedsRevision={revisionMap[activeNotesModal.id] ?? activeNotesModal.needsRevision}
          onSave={async (notes, needsRev) => {
            await updateNotes(activeNotesModal.id, notes, needsRev);
          }}
        />
      )}

      {activeCfModal && (
        <CodeforcesSuggestModal
          isOpen={!!activeCfModal}
          onClose={() => setActiveCfModal(null)}
          questionId={activeCfModal.id}
          questionTitle={activeCfModal.title}
          questionExternalId={activeCfModal.externalId}
        />
      )}
    </div>
  );
};
