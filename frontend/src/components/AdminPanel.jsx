import React, { useState, useEffect, useCallback } from 'react';
import { fetchSubmissionsApi, fetchStatsApi, deleteSubmissionApi } from '../api/submissionApi';
import { AgeFilter } from './AgeFilter';
import { useToast } from '../context/ToastContext';
import { 
  Users, 
  MapPin, 
  Hash,
  Trash2, 
  Download, 
  MessageSquare, 
  RefreshCw, 
  Sparkles, 
  BarChart3,
  Calendar,
  AlertTriangle,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Heart
} from 'lucide-react';
import { OTHER_INTEREST_VALUE, formatInterestLabel } from '../constants/interests';

const getSubmissionInterests = (sub) => {
  if (Array.isArray(sub?.interests)) return sub.interests.filter(Boolean);
  if (typeof sub?.interests === 'string' && sub.interests.trim()) {
    try {
      const parsed = JSON.parse(sub.interests);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
};

const getInterestChipLabel = (item, interestOther) => {
  if (item === OTHER_INTEREST_VALUE) {
    return interestOther ? `Other · ${interestOther}` : 'Other';
  }
  return formatInterestLabel(item);
};

const InterestsCell = ({ sub }) => {
  const selectedInterests = getSubmissionInterests(sub);

  if (!selectedInterests.length) {
    return <span className="text-slate-400 text-xs italic">N/A</span>;
  }

  return (
    <div className="w-[260px] rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-white p-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-amber-100">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center">
            <Heart className="w-3 h-3" />
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Interests
          </span>
        </div>
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-gold-btn text-white text-[10px] font-extrabold">
          {selectedInterests.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {selectedInterests.map((item) => {
          const isOther = item === OTHER_INTEREST_VALUE;
          const label = getInterestChipLabel(item, sub.interest_other);

          return (
            <span
              key={`${sub.id}-${item}`}
              title={label}
              className={`flex min-w-0 items-center h-7 px-2 rounded-lg border text-[11px] font-bold leading-none truncate ${
                isOther
                  ? 'col-span-2 bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-white text-amber-900 border-amber-200'
              }`}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const AdminPanel = () => {
  const toast = useToast();

  const [submissions, setSubmissions] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name, whatsapp }

  // Filter States
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [interests, setInterests] = useState([]);
  const [referralSources, setReferralSources] = useState([]);
  const [whoAreYou, setWhoAreYou] = useState([]);
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('DESC');

  // Pagination States
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page to 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [minAge, maxAge, debouncedSearch, interests, referralSources, whoAreYou, sortBy, order, limit]);

  // Fetch Submissions based on current filters and pagination
  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSubmissionsApi({
        minAge,
        maxAge,
        search: debouncedSearch,
        interests,
        referralSources,
        whoAreYou,
        sortBy,
        order,
        page,
        limit
      });
      setSubmissions(data.data || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load submissions from database.');
    } finally {
      setIsLoading(false);
    }
  }, [minAge, maxAge, debouncedSearch, interests, referralSources, whoAreYou, sortBy, order, page, limit, toast]);

  // Fetch Dashboard Stats
  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStatsApi();
      setStats(data.data || null);
    } catch (error) {
      console.error('Stats loading failed', error);
    }
  }, []);

  useEffect(() => {
    loadSubmissions();
    loadStats();
  }, [loadSubmissions, loadStats]);

  // Reset Filters
  const handleResetFilters = () => {
    setMinAge('');
    setMaxAge('');
    setSearch('');
    setDebouncedSearch('');
    setInterests([]);
    setReferralSources([]);
    setWhoAreYou([]);
    setSortBy('created_at');
    setOrder('DESC');
    setPage(1);
    toast.info('Filters reset to default.');
  };

  // Open Delete Confirmation Modal
  const promptDelete = (sub) => {
    setDeleteTarget({
      id: sub.id,
      name: sub.name,
      whatsapp: sub.whatsapp_number
    });
  };

  // Confirm Delete Action
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const { id, name } = deleteTarget;
    setDeletingId(id);
    try {
      await deleteSubmissionApi(id);
      toast.success(`Submission for "${name}" deleted successfully.`);
      setDeleteTarget(null);
      loadSubmissions();
      loadStats();
    } catch (error) {
      toast.error(error.message || 'Failed to delete submission.');
    } finally {
      setDeletingId(null);
    }
  };

  // Export ALL filtered records to CSV
  const exportToCSV = async () => {
    try {
      toast.info('Preparing CSV export...');
      const fullData = await fetchSubmissionsApi({
        minAge,
        maxAge,
        search: debouncedSearch,
        interests,
        referralSources,
        whoAreYou,
        sortBy,
        order,
        limit: 100000
      });

      const records = fullData.data || [];
      if (records.length === 0) {
        toast.warning('No data to export.');
        return;
      }

      const formatInterests = (record) => {
        const selected = Array.isArray(record.interests) ? record.interests : [];
        if (!selected.length) return '';
        return selected
          .map((item) =>
            item === OTHER_INTEREST_VALUE && record.interest_other
              ? `Other: ${record.interest_other}`
              : formatInterestLabel(item)
          )
          .join('; ');
      };

      const headers = ['ID', 'Name', 'Who Are You', 'WhatsApp Number', 'Age', 'Residential Area', 'Pincode', 'Referral Source', 'Referral Detail', 'Interests', 'Submission Date'];
      const rows = records.map((s) => [
        s.id,
        `"${s.name.replace(/"/g, '""')}"`,
        `"${(s.who_are_you || '').replace(/"/g, '""')}"`,
        `"${s.whatsapp_number}"`,
        s.age,
        `"${s.residential_area.replace(/"/g, '""')}"`,
        `"${s.pincode || ''}"`,
        `"${(s.referral_source || '').replace(/"/g, '""')}"`,
        `"${(s.referral_detail || '').replace(/"/g, '""')}"`,
        `"${formatInterests(s).replace(/"/g, '""')}"`,
        `"${new Date(s.created_at).toLocaleString()}"`
      ]);

      const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `user_submissions_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Exported ${records.length} submissions to CSV successfully!`);
    } catch (error) {
      toast.error('Failed to export CSV data.');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-fade-in">

      {/* Left filter bar */}
      <AgeFilter
        minAge={minAge}
        setMinAge={setMinAge}
        maxAge={maxAge}
        setMaxAge={setMaxAge}
        search={search}
        setSearch={setSearch}
        interests={interests}
        setInterests={setInterests}
        referralSources={referralSources}
        setReferralSources={setReferralSources}
        whoAreYou={whoAreYou}
        setWhoAreYou={setWhoAreYou}
        sortBy={sortBy}
        setSortBy={setSortBy}
        order={order}
        setOrder={setOrder}
        onReset={handleResetFilters}
      />

      <div className="flex-1 min-w-0 space-y-6">
      
      {/* Metric Cards Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        
        {/* Card 1: Total Entries */}
        <div className="glass-panel p-5 rounded-2xl border border-gold-500/20 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Submissions</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {stats ? stats.totalSubmissions : '...'}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-gold-500/30 flex items-center justify-center text-gold-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Average Age */}
        <div className="glass-panel p-5 rounded-2xl border border-gold-500/20 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Age</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {stats ? `${stats.avgAge} yrs` : '...'}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-gold-500/30 flex items-center justify-center text-gold-600">
            <BarChart3 className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Age Range */}
        <div className="glass-panel p-5 rounded-2xl border border-gold-500/20 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Youngest / Oldest</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
              {stats ? `${stats.minAge} - ${stats.maxAge} yrs` : '...'}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-gold-500/30 flex items-center justify-center text-gold-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Top Area */}
        <div className="glass-panel p-5 rounded-2xl border border-gold-500/20 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Area</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-1 truncate max-w-[140px]" title={stats?.topArea}>
              {stats ? stats.topArea : '...'}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-gold-500/30 flex items-center justify-center text-gold-600">
            <MapPin className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Table Section */}
      <div className="glass-panel rounded-2xl border border-gold-500/20 overflow-hidden shadow-lg">
        
        {/* Table Header Controls */}
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Submissions List</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-gold-500/30">
              {submissions.length} results
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { loadSubmissions(); loadStats(); }}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shadow-sm"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-btn text-white font-bold text-xs shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Submissions Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200 text-xs uppercase font-bold tracking-wider text-slate-700">
                <th className="py-4 px-6">ID</th>
                <th className="py-4 px-6">User</th>
                <th className="py-4 px-6">Who Are You</th>
                <th className="py-4 px-6">WhatsApp</th>
                <th className="py-4 px-6">Age</th>
                <th className="py-4 px-6">Residential Area</th>
                <th className="py-4 px-6">Pincode</th>
                <th className="py-4 px-6">Referral Source</th>
                <th className="py-4 px-6">Referral Detail</th>
                <th className="py-4 px-6 min-w-[280px]">Interests</th>
                <th className="py-4 px-6">Submitted At</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm bg-white">
              {isLoading ? (
                // Skeleton Rows
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-6"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-32"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-28"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-12"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-36"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-36"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded w-28"></div></td>
                    <td className="py-4 px-6 text-right"><div className="h-4 bg-slate-200 rounded w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : submissions.length === 0 ? (
                // Empty State
                <tr>
                  <td colSpan="12" className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Sparkles className="w-8 h-8 text-gold-500 mb-2" />
                      <p className="text-base font-semibold text-slate-800">No submissions found</p>
                      <p className="text-xs text-slate-500">Try adjusting your search, age, interest, or referral filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs text-slate-500 font-bold">
                      #{sub.id}
                    </td>

                    {/* Name */}
                    <td className="py-4 px-6 font-bold text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 border border-gold-500/30 text-amber-900 font-extrabold flex items-center justify-center text-xs">
                          {sub.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{sub.name}</span>
                      </div>
                    </td>

                    {/* Who Are You */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-plum-50 text-plum-800 border border-plum-200 text-xs font-semibold">
                        {sub.who_are_you || 'N/A'}
                      </span>
                    </td>

                    {/* WhatsApp */}
                    <td className="py-4 px-6">
                      <a
                        href={`https://wa.me/${sub.whatsapp_number.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-mono font-bold transition-colors"
                        title="Chat on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{sub.whatsapp_number}</span>
                      </a>
                    </td>

                    {/* Age Badge */}
                    <td className="py-4 px-6">
                      <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-gold-500/30">
                        {sub.age} yrs
                      </span>
                    </td>

                    {/* Residential Area */}
                    <td className="py-4 px-6 text-slate-700 font-medium">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate max-w-[180px]" title={sub.residential_area}>
                          {sub.residential_area}
                        </span>
                      </div>
                    </td>

                    {/* Pincode */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-xs font-mono font-bold">
                        <Hash className="w-3 h-3 text-gold-600" />
                        {sub.pincode || 'N/A'}
                      </span>
                    </td>

                    {/* Referral Source */}
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-semibold">
                        {sub.referral_source || 'N/A'}
                      </span>
                    </td>

                    {/* Referral Detail */}
                    <td className="py-4 px-6 text-slate-700 font-medium text-xs">
                      {sub.referral_detail ? (
                        <span className="bg-slate-100 px-2 py-1 rounded text-slate-800 font-mono">
                          {sub.referral_detail}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-italic">N/A</span>
                      )}
                    </td>

                    {/* Interests */}
                    <td className="py-4 px-5 align-top">
                      <InterestsCell sub={sub} />
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6 text-xs text-slate-500 font-medium">
                      {new Date(sub.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => promptDelete(sub)}
                        disabled={deletingId === sub.id}
                        className="p-2 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-colors disabled:opacity-50"
                        title="Delete Submission"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination Controls Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Summary text & Rows-per-page dropdown */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <div>
              Showing{' '}
              <span className="font-extrabold text-slate-900">
                {pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1}
              </span>{' '}
              to{' '}
              <span className="font-extrabold text-slate-900">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{' '}
              of <span className="font-extrabold text-slate-900">{pagination.total}</span> entries
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="limit-select" className="text-slate-500 font-bold">Rows per page:</label>
              <select
                id="limit-select"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold focus:outline-none focus:border-gold-500 shadow-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-1">
            {/* First Page */}
            <button
              onClick={() => setPage(1)}
              disabled={!pagination.hasPrevPage || isLoading}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            {/* Prev Page */}
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={!pagination.hasPrevPage || isLoading}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 px-3 text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            {/* Page Number Buttons */}
            <div className="flex items-center gap-1 px-1">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  return (
                    p === 1 ||
                    p === pagination.totalPages ||
                    Math.abs(p - pagination.page) <= 1
                  );
                })
                .map((p, idx, arr) => {
                  const prevP = arr[idx - 1];
                  const showEllipsis = prevP && p - prevP > 1;

                  return (
                    <React.Fragment key={p}>
                      {showEllipsis && <span className="px-1 text-slate-400 text-xs font-bold">...</span>}
                      <button
                        onClick={() => setPage(p)}
                        disabled={isLoading}
                        className={`w-8 h-8 rounded-lg text-xs font-extrabold transition-all ${
                          pagination.page === p
                            ? 'bg-gold-btn text-white shadow-md shadow-gold-500/20'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 shadow-sm'
                        }`}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  );
                })}
            </div>

            {/* Next Page */}
            <button
              onClick={() => setPage((prev) => Math.min(pagination.totalPages, prev + 1))}
              disabled={!pagination.hasNextPage || isLoading}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 px-3 text-xs font-bold"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Last Page */}
            <button
              onClick={() => setPage(pagination.totalPages)}
              disabled={!pagination.hasNextPage || isLoading}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setDeleteTarget(null)}
        >
          <div 
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-rose-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Delete Submission</h3>
                  <p className="text-xs text-slate-500 font-medium">This action cannot be undone</p>
                </div>
              </div>
              <button 
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                Are you sure you want to permanently delete the submission record for:
              </p>
              
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-500">User Name:</span>
                  <span className="font-extrabold text-slate-900">{deleteTarget.name}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-500">Record ID:</span>
                  <span className="font-mono text-slate-700 font-bold">#{deleteTarget.id}</span>
                </div>
                {deleteTarget.whatsapp && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-500">WhatsApp:</span>
                    <span className="font-mono text-emerald-700 font-bold">{deleteTarget.whatsapp}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Buttons */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId === deleteTarget.id}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-all shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingId === deleteTarget.id}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition-all shadow-md shadow-rose-600/20 flex items-center gap-2 disabled:opacity-50"
              >
                {deletingId === deleteTarget.id ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Yes, Delete Submission
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
