import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  ExternalLink,
  Bookmark,
  FileEdit,
  ChevronLeft,
  ChevronRight,
  Building2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { Question, Pagination } from '../types/index.js';
import { useAuthStore } from '../stores/authStore.js';
import { useProgressStore } from '../stores/progressStore.js';
import { DifficultyBadge } from '../components/ui/DifficultyBadge.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { NotesModal } from '../components/ui/NotesModal.js';
import { CodeforcesSuggestModal } from '../components/ui/CodeforcesSuggestModal.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { Button } from '../components/ui/Button.js';

export const QuestionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuthStore();
  const {
    statusMap,
    bookmarkMap,
    notesMap,
    revisionMap,
    setStatus,
    toggleBookmark,
    updateNotes,
    registerInitial
  } = useProgressStore();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guestNotice, setGuestNotice] = useState<string | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 1
  });

  const search = searchParams.get('search') || '';
  const difficulty = searchParams.get('difficulty') || 'All';
  const statusFilter = searchParams.get('status') || 'ALL';
  const sortBy = searchParams.get('sortBy') || 'id';
  const order = searchParams.get('order') || 'asc';
  const page = parseInt(searchParams.get('page') || '1', 10);

  // Modals
  const [activeNotesModal, setActiveNotesModal] = useState<Question | null>(null);
  const [activeCfModal, setActiveCfModal] = useState<Question | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, [search, difficulty, statusFilter, sortBy, order, page, isAuthenticated]);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '30',
        sortBy,
        order
      });

      if (search.trim()) params.append('search', search.trim());
      if (difficulty !== 'All') params.append('difficulty', difficulty);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);

      const res = await api.get(`/questions?${params.toString()}`);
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
    } catch (err: any) {
      console.error('Error fetching questions:', err);
      setError(getErrorMessage(err, 'Failed to load questions catalog.'));
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'All' && value !== 'ALL') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const setPage = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Question Explorer
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Complete database of 3,399 interview problems. Solving reflects across all companies.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => updateParam('search', e.target.value)}
            placeholder="Search by title or #ID..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] placeholder-[#64748B] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Difficulty Filter Chips */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => updateParam('difficulty', diff)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  difficulty === diff
                    ? 'bg-white text-[#142B52] shadow-sm'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          {isAuthenticated && (
            <select
              value={statusFilter}
              onChange={(e) => updateParam('status', e.target.value)}
              className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="ALL">All Statuses</option>
              <option value="SOLVED">Solved</option>
              <option value="ATTEMPTED">Attempted</option>
              <option value="UNSOLVED">To Do</option>
            </select>
          )}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B] font-medium">Sort by:</span>
          <select
            value={`${sortBy}-${order}`}
            onChange={(e) => {
              const [newSort, newOrder] = e.target.value.split('-');
              const newParams = new URLSearchParams(searchParams);
              newParams.set('sortBy', newSort);
              newParams.set('order', newOrder);
              newParams.set('page', '1');
              setSearchParams(newParams);
            }}
            className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
          >
            <option value="id-asc">Problem # (Low to High)</option>
            <option value="id-desc">Problem # (High to Low)</option>
            <option value="acceptance-desc">Highest Acceptance Rate</option>
            <option value="acceptance-asc">Lowest Acceptance Rate</option>
            <option value="title-asc">Title (A - Z)</option>
          </select>
        </div>
      </div>

      {/* Questions Table */}
      {error ? (
        <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Unable to load questions</h3>
            <p className="text-xs text-[#64748B] mt-1">{error}</p>
          </div>
          <Button variant="primary" size="sm" onClick={fetchQuestions} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-sm">
          {loading ? (
            <div className="p-12 space-y-3">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-10 w-full" count={8} />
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
                    <th className="px-4 py-3.5 w-36">Asked In</th>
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
                      <tr key={q.id} className="hover:bg-[#F8FAFC] transition-colors group">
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

                        <td className="px-4 py-3 font-mono text-[#64748B]">
                          <span className="inline-flex items-center gap-1 text-[#172033] font-medium">
                            <Building2 className="w-3 h-3 text-[#64748B]" />
                            {q.companyCount || 1} entries
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <a
                              href={q.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open original LeetCode problem"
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
                        No questions match the current filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-6">
          <span className="text-xs text-[#64748B] font-medium">
            Showing {(pagination.page - 1) * pagination.limit + 1} -{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} questions
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(pagination.page - 1)}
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
              onClick={() => setPage(pagination.page + 1)}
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
