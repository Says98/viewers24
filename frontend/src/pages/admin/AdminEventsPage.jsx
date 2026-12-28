import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Archive,
  CalendarDays,
  Clock3,
  Edit3,
  MapPin,
  PlusCircle,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  Users
} from 'lucide-react';
import { PaginationBar } from '../../components/common/PaginationBar';
import { useToast } from '../../context/ToastContext';
import {
  deleteEventApi,
  fetchEventMetaApi,
  fetchEventsApi
} from '../../api/eventApi';
import { ConfirmModal } from '../../components/admin/ConfirmModal';
import { formatPrice, getDayOfWeek } from '../../utils/eventForm';

const EventCard = ({ event, basePath, isArchive, onDelete }) => (
  <article className="glass-card rounded-2xl overflow-hidden">
    <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
      {event.thumbnailImage ? (
        <img src={event.thumbnailImage} alt={event.title} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-slate-400 text-sm font-semibold">No thumbnail</div>
      )}
    </div>

    <div className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
              event.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
            }`}>
              {event.isPublished ? 'Published' : 'Draft'}
            </span>
            <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
              event.status === 'past' ? 'bg-slate-200 text-slate-700' : 'bg-sky-100 text-sky-700'
            }`}>
              {event.status === 'past' ? 'Past' : 'Upcoming'}
            </span>
            {!isArchive && event.isFreeEntry && (
              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                Free Entry
              </span>
            )}
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 leading-tight">{event.title}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-gold-600" />
          <span>{event.eventDate} · {event.dayOfEvent || getDayOfWeek(event.eventDate)}</span>
        </div>
        {!isArchive && event.startTime && event.endTime && (
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-gold-600" />
            <span>{String(event.startTime).slice(0, 5)} - {String(event.endTime).slice(0, 5)}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gold-600" />
          <span>{event.city} · {event.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-gold-600" />
          <span>{event.genre === 'other' ? event.genreOther : event.genre}</span>
        </div>
      </div>

      {!isArchive && (
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-900 border border-amber-200">
            {formatPrice(event.discountedTicketPrice || event.originalTicketPrice, event.isFreeEntry)}
          </span>
          {!event.isFreeEntry && event.discountedTicketPrice && (
            <span className="text-slate-400 line-through">{formatPrice(event.originalTicketPrice, false)}</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <Link
          to={`${basePath}/${event.id}/interested`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <Users className="h-3.5 w-3.5" />
          {event.interestedCount || 0} interested
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`${basePath}/${event.id}/edit`}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(event)}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>
    </div>
  </article>
);

export const AdminEventsPage = ({ cms = 'events' }) => {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isArchive = cms === 'archives';
  const basePath = isArchive ? '/admin/archives' : '/admin/events';

  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(1, Math.min(100, Number(searchParams.get('limit') || 9)));
  const city = searchParams.get('city') || '';
  const genre = searchParams.get('genre') || '';
  const search = searchParams.get('search') || '';
  const statusParam = searchParams.get('status');
  const status = isArchive
    ? 'past'
    : (['upcoming', 'all'].includes(statusParam) ? statusParam : 'upcoming');

  const [searchInput, setSearchInput] = useState(search);
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ genres: [], cities: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const loadMeta = useCallback(async () => {
    try {
      const response = await fetchEventMetaApi();
      setMeta(response.data);
    } catch (error) {
      toast.error(error.message || 'Failed to load event metadata');
    }
  }, [toast]);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchEventsApi({
        page,
        limit,
        city: city || undefined,
        genre: genre || undefined,
        search: search || undefined,
        status
      }, { admin: true });

      setEvents(response.data || []);
      setPagination(response.pagination || {
        total: response.data?.length || 0,
        page,
        limit,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false
      });
    } catch (error) {
      toast.error(error.message || `Failed to load ${isArchive ? 'archive events' : 'events'}`);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, city, genre, search, status, toast, isArchive]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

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
    loadEvents();
  }, [loadEvents]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteEventApi(deleteTarget.id);
      toast.success(isArchive ? 'Archive event deleted successfully' : 'Event deleted successfully');
      setDeleteTarget(null);
      loadEvents();
    } catch (error) {
      toast.error(error.message || 'Failed to delete event');
    } finally {
      setIsDeleting(false);
    }
  };

  const EmptyIcon = isArchive ? Archive : CalendarDays;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
              placeholder={isArchive
                ? 'Search archive events by title, city, or location...'
                : 'Search events by title, city, or location...'}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          {!isArchive && (
            <select
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm"
              value={status}
              onChange={(e) => updateParams({ status: e.target.value === 'upcoming' ? '' : e.target.value, page: 1 })}
            >
              <option value="upcoming">Upcoming</option>
              <option value="all">All dates</option>
            </select>
          )}

          <select
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm"
            value={city}
            onChange={(e) => updateParams({ city: e.target.value, page: 1 })}
          >
            <option value="">All cities</option>
            {meta.cities.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>

          <select
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm"
            value={genre}
            onChange={(e) => updateParams({ genre: e.target.value, page: 1 })}
          >
            <option value="">All genres</option>
            {meta.genres.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>

          <button
            type="button"
            onClick={loadEvents}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <Link
            to={`${basePath}/new`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-4 py-3 text-sm font-bold text-white shadow-md"
          >
            <PlusCircle className="h-4 w-4" />
            {isArchive ? 'Add Archive Event' : 'New Event'}
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((item) => (
            <div key={item} className="glass-card rounded-2xl h-[420px] animate-pulse bg-white/70" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <EmptyIcon className="mx-auto h-10 w-10 text-gold-600" />
          <h3 className="mt-4 text-lg font-extrabold text-slate-900">
            {isArchive ? 'No archive events found' : 'No events found'}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {search || city || genre || (!isArchive && status !== 'upcoming')
              ? 'Try adjusting your search or filters.'
              : (isArchive
                ? 'Add a past event to publish it on the public Archives page.'
                : 'Create your first upcoming event to get started.')}
          </p>
          <Link
            to={`${basePath}/new`}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold-btn px-5 py-3 text-sm font-bold text-white"
          >
            <PlusCircle className="h-4 w-4" />
            {isArchive ? 'Add Archive Event' : 'Create Event'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              basePath={basePath}
              isArchive={isArchive}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <PaginationBar
        pagination={pagination}
        page={page}
        limit={limit}
        onPageChange={(nextPage) => updateParams({ page: nextPage })}
        onLimitChange={(nextLimit) => updateParams({ limit: nextLimit, page: 1 })}
        isLoading={isLoading}
        limitOptions={[6, 9, 12, 24]}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={isArchive ? 'Delete Archive Event' : 'Delete Event'}
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will also remove linked artist images from Cloudinary.`}
        confirmLabel={isArchive ? 'Delete Archive Event' : 'Delete Event'}
        isLoading={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};
