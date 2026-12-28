import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  RefreshCw,
  Search,
  Users
} from 'lucide-react';
import { PaginationBar } from '../../components/common/PaginationBar';
import { fetchEventInterestedUsersApi } from '../../api/eventApi';
import { useToast } from '../../context/ToastContext';

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const AdminEventInterestedPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const toast = useToast();
  const isArchive = location.pathname.includes('/archives');
  const listPath = isArchive ? '/admin/archives' : '/admin/events';
  const listLabel = isArchive ? 'Back to Archives' : 'Back to Events';
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(1, Math.min(100, Number(searchParams.get('limit') || 10)));
  const search = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [eventInfo, setEventInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });

  const updateParams = useCallback((updates) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });

    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  const loadInterestedUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchEventInterestedUsersApi(id, { page, limit, search });
      setEventInfo(response.event || null);
      setUsers(response.data || []);
      setPagination(response.pagination || {
        total: response.data?.length || 0,
        page,
        limit,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false
      });
    } catch (error) {
      toast.error(error.message || 'Failed to load interested users');
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [id, page, limit, search, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        updateParams({ search: searchInput, page: 1 });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    loadInterestedUsers();
  }, [loadInterestedUsers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {listLabel}
        </Link>

        <button
          type="button"
          onClick={loadInterestedUsers}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-gold-700">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{eventInfo?.title || 'Event'}</h2>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {eventInfo?.eventDate || '—'}
              <span className="text-slate-300">·</span>
              <span className="font-bold text-gold-700">{pagination.total} interested</span>
            </p>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-white/70">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
              placeholder="Search by name, WhatsApp, area, or pincode..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-extrabold text-slate-600">Name</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">WhatsApp</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">Age</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">Area</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">Pincode</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">Interested At</th>
                <th className="px-4 py-3 font-extrabold text-slate-600">Registered At</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-gold-600" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    No interested users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-t border-slate-100 hover:bg-amber-50/40">
                    <td className="px-4 py-3 font-bold text-slate-900">{user.name || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{user.whatsappNumber || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{user.age ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{user.residentialArea || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{user.pincode || '—'}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDateTime(user.interestedAt)}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDateTime(user.registeredAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50/70">
          <PaginationBar
            pagination={pagination}
            page={page}
            limit={limit}
            onPageChange={(nextPage) => updateParams({ page: nextPage })}
            onLimitChange={(nextLimit) => updateParams({ limit: nextLimit, page: 1 })}
            isLoading={isLoading}
            limitOptions={[5, 10, 25, 50]}
            itemLabel="users"
          />
        </div>
      </div>
    </div>
  );
};
