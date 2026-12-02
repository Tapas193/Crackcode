import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ExternalLink,
  Trash2,
  FileEdit,
  Building2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { useAuthStore } from '../stores/authStore.js';
import { DifficultyBadge } from '../components/ui/DifficultyBadge.js';
import { StatusBadge } from '../components/ui/StatusBadge.js';
import { NotesModal } from '../components/ui/NotesModal.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { EmptyState } from '../components/ui/EmptyState.js';
import { Button } from '../components/ui/Button.js';

export const BookmarksPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [revisionOnly, setRevisionOnly] = useState(false);

  const [activeNotesModal, setActiveNotesModal] = useState<any | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBookmarks();
    } else {
      setLoading(false);
    }
  }, [page, isAuthenticated]);

  const fetchBookmarks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/bookmarks?page=${page}&limit=50`);
      if (!Array.isArray(res.data?.data)) {
        throw new Error('Unexpected response from server.');
      }
      setBookmarks(res.data.data);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotal(res.data.pagination?.total || 0);
    } catch (err: any) {
      console.error('Error fetching bookmarks:', err);
      setError(getErrorMessage(err, 'Failed to load bookmarked problems.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (questionId: string) => {
    try {
      await api.delete(`/bookmarks/${questionId}`);
      setBookmarks((prev) => prev.filter((b) => b.questionId !== questionId));
      setTotal((t) => Math.max(0, t - 1));
    } catch (err) {
      console.error('Error removing bookmark:', err);
    }
  };

  const handleSaveNotes = async (notes: string, needsRevision: boolean) => {
    if (!activeNotesModal) return;
    await api.patch(`/progress/${activeNotesModal.questionId}`, {
      notes,
      needsRevision
    });
    setBookmarks((prev) =>
      prev.map((b) =>
        b.questionId === activeNotesModal.questionId ? { ...b, notes, needsRevision } : b
      )
    );
  };

  const availableCompanies = useMemo(() => {
    const set = new Set<string>();
    bookmarks.forEach((b) => {
      (b.companies || []).forEach((c: string) => set.add(c));
    });
    return Array.from(set).sort();
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesTitle = b.title?.toLowerCase().includes(q);
        const matchesId = String(b.externalId || '').includes(q);
        if (!matchesTitle && !matchesId) return false;
      }
      if (difficultyFilter !== 'All' && b.difficulty !== difficultyFilter) {
        return false;
      }
      if (companyFilter !== 'All' && !(b.companies || []).includes(companyFilter)) {
        return false;
      }
      if (revisionOnly && !b.needsRevision) {
        return false;
      }
      return true;
    });
  }, [bookmarks, search, difficultyFilter, companyFilter, revisionOnly]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Saved Bookmarks & Notes
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Questions flagged for targeted revision and problem-solving notes.
          </p>
        </div>

        <span className="text-xs font-semibold text-[#142B52] px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] shadow-sm">
          {total} Bookmarked Problems
        </span>
      </div>

      {/* Filters Toolbar */}
      {isAuthenticated && bookmarks.length > 0 && (
        <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved problems..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033] placeholder-[#64748B] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {availableCompanies.length > 0 && (
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              >
                <option value="All">All Companies</option>
                {availableCompanies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172033] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={revisionOnly}
              onChange={(e) => setRevisionOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>Needs Revision Only</span>
          </label>
        </div>
      )}

      {!isAuthenticated ? (
        <EmptyState
          icon={Bookmark}
          title="Sign in to view your bookmarks"
          description="Bookmarking allows you to save challenging problems, record personal notes and key insights, and review them before your technical interviews."
          actionLabel="Go to Sign In"
          onAction={() => navigate('/')}
        />
      ) : error ? (
        <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Unable to load bookmarks</h3>
            <p className="text-xs text-[#64748B] mt-1">{error}</p>
          </div>
          <Button variant="primary" size="sm" onClick={fetchBookmarks} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-44" count={6} />
        </div>
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your bookmarked questions will appear here"
          description="Star questions while practicing in Company or Question Explorer to save them for quick revision."
          actionLabel="Explore Questions"
          onAction={() => navigate('/questions')}
        />
      ) : filteredBookmarks.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching bookmarks"
          description="No saved problems match your active search or filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setDifficultyFilter('All');
            setCompanyFilter('All');
            setRevisionOnly(false);
          }}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBookmarks.map((b) => (
              <div
                key={b.questionId}
                className="p-5 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-between space-y-4 shadow-sm hover:border-[#BFDBFE] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#64748B] font-bold">
                          #{b.externalId}
                        </span>
                        <a
                          href={b.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-bold text-[#172033] hover:text-[#2563EB] transition-colors inline-flex items-center gap-1"
                        >
                          <span>{b.title}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <DifficultyBadge difficulty={b.difficulty} size="sm" />
                        <StatusBadge status={b.status} />
                        {b.needsRevision && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Revision Queued
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setActiveNotesModal(b)}
                        title="Edit Notes"
                        className="p-1.5 text-slate-400 hover:text-[#2563EB] hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <FileEdit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(b.questionId)}
                        title="Remove bookmark"
                        className="p-1.5 text-slate-400 hover:text-[#DC2626] hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notes Preview */}
                  {b.notes ? (
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#172033]">
                      <span className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">
                        Your Notes & Insights:
                      </span>
                      <p className="whitespace-pre-line leading-relaxed">{b.notes}</p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveNotesModal(b)}
                      className="text-xs text-[#2563EB] font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <FileEdit className="w-3 h-3" />
                      <span>Add problem notes or key insights...</span>
                    </button>
                  )}
                </div>

                {/* Company Appearances Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Asked by: {b.companies?.join(', ') || 'Various companies'}</span>
                  </div>

                  <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-2">
                    Saved {new Date(b.savedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 border-t border-[#E2E8F0]">
              <span className="text-xs text-[#64748B] font-medium">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] hover:bg-slate-50 disabled:opacity-40 shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[#172033] hover:bg-slate-50 disabled:opacity-40 shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeNotesModal && (
        <NotesModal
          isOpen={!!activeNotesModal}
          onClose={() => setActiveNotesModal(null)}
          questionTitle={activeNotesModal.title}
          questionExternalId={activeNotesModal.externalId}
          initialNotes={activeNotesModal.notes}
          initialNeedsRevision={activeNotesModal.needsRevision}
          onSave={handleSaveNotes}
        />
      )}
    </div>
  );
};
