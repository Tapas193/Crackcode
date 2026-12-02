import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Building2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowRight,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { Company, Pagination } from '../types/index.js';
import { useAuthStore } from '../stores/authStore.js';
import { Skeleton } from '../components/ui/Skeleton.js';
import { EmptyState } from '../components/ui/EmptyState.js';
import { Button } from '../components/ui/Button.js';

export const CompaniesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuthStore();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 24,
    total: 0,
    totalPages: 1
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});

  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'All';
  const sortBy = searchParams.get('sortBy') || 'totalQuestions';
  const order = searchParams.get('order') || 'desc';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const categories = [
    { id: 'All', label: 'All Companies' },
    { id: 'FAANG', label: 'FAANG & Big Tech' },
    { id: 'Product', label: 'Product Giants' },
    { id: 'Finance', label: 'Finance & Quant' },
    { id: 'Indian Tech', label: 'Indian Unicorns' },
    { id: 'IT Services', label: 'IT Services' }
  ];

  useEffect(() => {
    fetchCompanies();
  }, [searchQuery, selectedCategory, sortBy, order, page, isAuthenticated]);

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '24',
        sortBy,
        order
      });

      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);

      const res = await api.get(`/companies?${params.toString()}`);
      if (!Array.isArray(res.data?.data)) {
        throw new Error('Unexpected response from server.');
      }
      setCompanies(res.data.data);
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }
      if (res.data.categoryCounts) {
        setCategoryCounts(res.data.categoryCounts);
      }
    } catch (err: any) {
      console.error('Error fetching companies:', err);
      setError(getErrorMessage(err, 'Failed to load company catalog.'));
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'All') {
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

  return (
    <div className="space-y-6">
      {/* Page Header & Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B52] tracking-tight">
            Company Explorer
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Browse 659 companies and practice interview questions filtered by interview recency.
          </p>
        </div>

        {/* Search input */}
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => updateParam('search', e.target.value)}
            placeholder="Search companies (Google, Uber, Meta)..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] placeholder-[#64748B] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Category Tabs & Sorting */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = cat.id === 'All' ? pagination.total : categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#142B52] text-white border-[#142B52] shadow-sm'
                    : 'bg-white text-[#64748B] hover:text-[#172033] border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                <span>{cat.label}</span>
                {count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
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

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B] flex items-center gap-1 font-medium">
            <ArrowUpDown className="w-3.5 h-3.5" />
            Sort by:
          </span>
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
            className="px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#172033] font-medium focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] shadow-sm"
          >
            <option value="totalQuestions-desc">Most Questions Asked</option>
            <option value="totalQuestions-asc">Fewest Questions</option>
            <option value="name-asc">Alphabetical (A - Z)</option>
            <option value="name-desc">Alphabetical (Z - A)</option>
          </select>
        </div>
      </div>

      {/* Companies Grid */}
      {error ? (
        <div className="p-8 bg-white rounded-xl border border-[#FECACA] shadow-sm text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-[#DC2626] mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Unable to load companies</h3>
            <p className="text-xs text-[#64748B] mt-1">{error}</p>
          </div>
          <Button variant="primary" size="sm" onClick={fetchCompanies} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-52 rounded-xl bg-white border border-[#E2E8F0] p-5 space-y-4 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="w-16 h-5 rounded-full" />
              </div>
              <Skeleton className="w-3/4 h-5" />
              <Skeleton className="w-full h-2 rounded-full" />
              <Skeleton className="w-full h-8 rounded-lg" />
            </div>
          ))}
        </div>
      ) : companies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {companies.map((c) => {
            const easyPct = c.totalQuestions > 0 ? (c.easyCount / c.totalQuestions) * 100 : 0;
            const medPct = c.totalQuestions > 0 ? (c.mediumCount / c.totalQuestions) * 100 : 0;
            const hardPct = c.totalQuestions > 0 ? (c.hardCount / c.totalQuestions) * 100 : 0;
            const solvedCount = c.solvedCount || 0;
            const completion = c.completionRate || 0;
            const completionLabel = solvedCount > 0 && completion === 0 ? '<1%' : `${completion}%`;

            return (
              <div
                key={c.id}
                className="bg-white border border-[#E2E8F0] hover:border-[#BFDBFE] rounded-xl p-5 transition-all shadow-sm hover:shadow-md flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-[#142B52] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                      {c.name.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-[#64748B] font-semibold border border-slate-200">
                      {c.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#172033] truncate">
                      {c.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      <strong className="text-[#172033] font-semibold">{c.totalQuestions}</strong> questions in catalog
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  {/* Difficulty Distribution Bar */}
                  <div className="space-y-1.5">
                    <div className="w-full h-2 bg-slate-100 rounded-full flex overflow-hidden">
                      <div style={{ width: `${easyPct}%` }} className="bg-[#16A34A]" title={`Easy: ${c.easyCount}`} />
                      <div style={{ width: `${medPct}%` }} className="bg-[#D97706]" title={`Medium: ${c.mediumCount}`} />
                      <div style={{ width: `${hardPct}%` }} className="bg-[#DC2626]" title={`Hard: ${c.hardCount}`} />
                    </div>
                    <div className="flex justify-between text-[10px] text-[#64748B] font-medium">
                      <span className="text-[#15803D]">{c.easyCount} Easy</span>
                      <span className="text-[#B45309]">{c.mediumCount} Med</span>
                      <span className="text-[#B91C1C]">{c.hardCount} Hard</span>
                    </div>
                  </div>

                  {/* Solved Progress */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748B] font-medium">Solved Progress:</span>
                    <span className="font-bold text-[#2563EB]">{completionLabel}</span>
                  </div>

                  {/* View Questions Button */}
                  <Link
                    to={`/companies/${c.slug}`}
                    className="w-full py-2 px-3 text-xs font-semibold rounded-lg text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>View Questions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="Try adjusting your search keywords or switching category filters."
          actionLabel="Clear All Filters"
          onAction={() => setSearchParams(new URLSearchParams())}
        />
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-6">
          <span className="text-xs text-[#64748B] font-medium">
            Showing {(pagination.page - 1) * pagination.limit + 1} -{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} companies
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
    </div>
  );
};
