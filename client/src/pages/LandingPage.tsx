import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Layers,
  Code2,
  ExternalLink,
  ChevronRight,
  Shield,
  Clock,
  Compass
} from 'lucide-react';
import { api } from '../api/client.js';
import { Company } from '../types/index.js';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Company[]>([]);
  const [popularCompanies, setPopularCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState({
    companies: 659,
    questions: 3399,
    relations: 39904
  });

  useEffect(() => {
    // Fetch popular companies
    api
      .get('/companies?limit=8&sortBy=totalQuestions&order=desc')
      .then((res) => {
        setPopularCompanies(res.data.data || []);
      })
      .catch((err) => console.error('Error fetching popular companies:', err));

    // Fetch live counts
    api
      .get('/admin/sync-status')
      .then((res) => {
        if (res.data.counts) {
          setStats({
            companies: res.data.counts.totalCompanies,
            questions: res.data.counts.totalQuestions,
            relations: res.data.counts.totalRelations
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/companies?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a11] text-slate-100 flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 overflow-hidden border-b border-slate-800/80">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0f_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dataset Snapshot • 650+ Top Tech Companies Updated</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
            Prepare Smarter.{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
              Crack Your Dream Company.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Data-driven technical interview preparation. Target company-specific DSA questions with exact recency
            periods, frequency statistics, personalized roadmaps, and verified cross-platform links.
          </p>

          {/* Search CTA Box */}
          <div className="max-w-xl mx-auto pt-2">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center shadow-2xl">
              <div className="absolute left-4 text-slate-400 pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search companies (e.g. Google, Amazon, Uber, Bloomberg)..."
                className="w-full pl-12 pr-32 py-4 bg-[#0d131f] border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 shadow-inner"
              />
              <button
                type="submit"
                className="absolute right-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
              >
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-slate-400">
              <span className="text-slate-500">Popular:</span>
              {['Google', 'Amazon', 'Meta', 'Microsoft', 'Bloomberg', 'Uber'].map((comp) => (
                <Link
                  key={comp}
                  to={`/companies/${comp.toLowerCase()}`}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-md text-slate-300 transition-colors"
                >
                  {comp}
                </Link>
              ))}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto border-t border-slate-800/80">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center">
              <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-white">
                {stats.companies}+
              </span>
              <span className="text-xs text-slate-400 font-medium">Top Tech Companies</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center">
              <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-indigo-400">
                {stats.questions.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-medium">Canonical LeetCode Problems</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center">
              <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-sky-400">
                {stats.relations.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-medium">Company-Question Datapoints</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center">
              <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400">
                5 Periods
              </span>
              <span className="text-xs text-slate-400 font-medium">30d / 3m / 6m / 1y / All</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Companies Grid */}
      <section className="py-20 border-b border-slate-800/80 bg-[#060910]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>Tier-1 Targets</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Most Frequently Practiced Companies
              </h2>
            </div>
            <Link
              to="/companies"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <span>View All 650+ Companies</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularCompanies.map((c) => (
              <Link
                key={c.id}
                to={`/companies/${c.slug}`}
                className="group p-5 bg-[#0d131f] hover:bg-slate-800/60 border border-slate-800 hover:border-indigo-500/40 rounded-xl transition-all glow-card space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-indigo-950/70 border border-indigo-800/40 flex items-center justify-center font-bold text-indigo-300 font-mono text-sm group-hover:scale-105 transition-transform">
                    {c.name.substring(0, 2).toUpperCase()}
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700/60 text-slate-400 font-medium">
                    {c.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    <strong className="text-slate-200 font-semibold">{c.totalQuestions}</strong> questions asked
                  </p>
                </div>

                {/* Difficulty Distribution Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full flex overflow-hidden">
                    <div
                      style={{ width: `${(c.easyCount / c.totalQuestions) * 100}%` }}
                      className="bg-emerald-500"
                      title={`Easy: ${c.easyCount}`}
                    />
                    <div
                      style={{ width: `${(c.mediumCount / c.totalQuestions) * 100}%` }}
                      className="bg-amber-500"
                      title={`Medium: ${c.mediumCount}`}
                    />
                    <div
                      style={{ width: `${(c.hardCount / c.totalQuestions) * 100}%` }}
                      className="bg-rose-500"
                      title={`Hard: ${c.hardCount}`}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>{c.easyCount} Easy</span>
                    <span>{c.mediumCount} Med</span>
                    <span>{c.hardCount} Hard</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="py-20 border-b border-slate-800/80 bg-[#070a11]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Why CRACKCODE
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Engineered for Serious Interview Preparation
            </h2>
            <p className="text-sm text-slate-400">
              Stop solving random problems without company context. Optimize your practice with real frequency
              intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#0d131f] border border-slate-800 rounded-xl space-y-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">5-Horizon Recency Filters</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Filter questions asked in the Last 30 Days, Last 3 Months, Last 6 Months, or Last 1 Year. Prioritize
                the exact problems trending in current interview loops.
              </p>
            </div>

            <div className="p-6 bg-[#0d131f] border border-slate-800 rounded-xl space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">Algorithmic Preparation Planner</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate deterministic 30-day, 3-month, or 6-month roadmaps based on genuine company data. Includes
                weekly revision checkpoints, mock interviews, and rescheduling for missed days.
              </p>
            </div>

            <div className="p-6 bg-[#0d131f] border border-slate-800 rounded-xl space-y-4">
              <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">Verified Codeforces Mappings</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct authentic LeetCode URLs combined with verified Codeforces problemset links for competitive
                programming practice. Zero fabricated links.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Preparation Roadmap Preview */}
      <section className="py-20 border-b border-slate-800/80 bg-[#060910]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              The CrackCode Method
            </span>
            <h2 className="text-3xl font-bold text-white tracking-tight">How It Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            <div className="p-5 bg-[#0d131f] border border-slate-800 rounded-xl space-y-3 relative">
              <span className="text-xs font-mono font-bold text-indigo-400">STEP 01</span>
              <h4 className="text-base font-bold text-white">Select Company</h4>
              <p className="text-xs text-slate-400">
                Choose from 650+ tech companies categorized by FAANG, Tier-1 Product, Quant, and Unicorns.
              </p>
            </div>

            <div className="p-5 bg-[#0d131f] border border-slate-800 rounded-xl space-y-3 relative">
              <span className="text-xs font-mono font-bold text-indigo-400">STEP 02</span>
              <h4 className="text-base font-bold text-white">Filter Recency</h4>
              <p className="text-xs text-slate-400">
                Focus on high-frequency questions asked in recent interview rounds (30 Days to 6 Months).
              </p>
            </div>

            <div className="p-5 bg-[#0d131f] border border-slate-800 rounded-xl space-y-3 relative">
              <span className="text-xs font-mono font-bold text-indigo-400">STEP 03</span>
              <h4 className="text-base font-bold text-white">Generate Roadmap</h4>
              <p className="text-xs text-slate-400">
                Create a customized 30-day, 3-month, or 6-month day-by-day plan with weekly revisions.
              </p>
            </div>

            <div className="p-5 bg-[#0d131f] border border-slate-800 rounded-xl space-y-3 relative">
              <span className="text-xs font-mono font-bold text-indigo-400">STEP 04</span>
              <h4 className="text-base font-bold text-white">Track Globally</h4>
              <p className="text-xs text-slate-400">
                Mark problems solved once. Progress automatically syncs across all companies asking that question.
              </p>
            </div>
          </div>

          <div className="text-center pt-4">
            <Link
              to="/companies"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/30"
            >
              <span>Start Preparing Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

