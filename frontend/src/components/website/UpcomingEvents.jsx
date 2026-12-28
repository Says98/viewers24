import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, ArrowRight, CalendarDays, Users } from 'lucide-react';
import { checkEventInterestApi, fetchEventsApi } from '../../api/eventApi';
import { PaginationBar } from '../common/PaginationBar';
import { useToast } from '../../context/ToastContext';
import { isPastEvent } from '../../utils/eventDisplay';
import { markInterestForStoredUser } from '../../utils/eventInterest';
import { EventCard } from './EventCard';
import { EventGridSkeleton } from './skeletons/PublicSkeletons';

const DEFAULT_PAGINATION = {
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false
};

export const UpcomingEvents = ({
  onRegisterClick,
  registeredUser,
  showHeader = true,
  paginate = false,
  page = 1,
  limit = 6,
  status = 'upcoming',
  onPageChange,
  preview = false,
  viewAllHref = '/events'
}) => {
  const toast = useToast();
  const sectionRef = useRef(null);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [interestedMap, setInterestedMap] = useState({});
  const [submittingEventId, setSubmittingEventId] = useState(null);
  const isPast = status === 'past';
  const skeletonCount = Math.min(Math.max(limit, 3), preview ? 6 : 9);

  useEffect(() => {
    let isCancelled = false;

    const loadEvents = async () => {
      setIsLoading(true);
      try {
        const response = await fetchEventsApi({
          page: paginate ? page : 1,
          limit,
          status
        });

        if (isCancelled) return;

        setEvents(response.data || []);
        setPagination(response.pagination || {
          ...DEFAULT_PAGINATION,
          total: response.data?.length || 0,
          limit
        });
      } catch {
        if (isCancelled) return;
        setEvents([]);
        setPagination(DEFAULT_PAGINATION);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadEvents();

    return () => {
      isCancelled = true;
    };
  }, [paginate, page, limit, status]);

  useEffect(() => {
    if (!registeredUser?.whatsappNumber || events.length === 0 || isPast) {
      setInterestedMap({});
      return undefined;
    }

    let isCancelled = false;

    const loadInterestStatus = async () => {
      const results = await Promise.all(
        events.map(async (eventItem) => {
          try {
            const response = await checkEventInterestApi(eventItem.id, registeredUser.whatsappNumber);
            return [eventItem.id, Boolean(response.interested)];
          } catch {
            return [eventItem.id, false];
          }
        })
      );

      if (!isCancelled) {
        setInterestedMap(Object.fromEntries(results));
      }
    };

    loadInterestStatus();

    return () => {
      isCancelled = true;
    };
  }, [events, registeredUser, isPast]);

  const handlePageChange = useCallback((nextPage) => {
    onPageChange?.(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [onPageChange]);

  const handleInterested = useCallback(async (event) => {
    if (isPastEvent(event)) {
      toast.info('This event has already ended.');
      return;
    }

    if (!registeredUser) {
      onRegisterClick(event);
      return;
    }

    if (interestedMap[event.id]) {
      toast.success(`You are already interested in "${event.title}".`);
      return;
    }

    setSubmittingEventId(event.id);

    try {
      const response = await markInterestForStoredUser(event.id);

      setInterestedMap((prev) => ({ ...prev, [event.id]: true }));

      if (response.alreadyInterested) {
        toast.success(`You are already interested in "${event.title}".`);
      } else {
        toast.success(`Your interest in "${event.title}" has been recorded!`);
      }
    } catch (error) {
      if (error.code === 'REGISTRATION_REQUIRED') {
        toast.info('Please register to show interest in events.');
        onRegisterClick(event);
        return;
      }
      toast.error(error.message || 'Could not mark your interest. Please try again.');
    } finally {
      setSubmittingEventId(null);
    }
  }, [registeredUser, interestedMap, onRegisterClick, toast]);

  const totalEvents = pagination.total || events.length;
  const hasMoreEvents = preview && totalEvents > events.length;

  return (
    <section
      ref={sectionRef}
      id={preview ? (isPast ? 'past-events' : 'upcoming-events') : undefined}
      className={`${preview ? 'py-16 sm:py-20' : 'pb-16 sm:pb-20'} ${
        isPast && preview
          ? 'bg-gradient-to-b from-slate-50/90 via-amber-50/20 to-transparent'
          : 'bg-gradient-to-b from-white/60 to-transparent'
      } scroll-mt-public-nav`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showHeader && (
          <div className={`mb-10 sm:mb-12 ${preview ? 'max-w-2xl' : 'text-center max-w-2xl mx-auto'}`}>
            <div className={`flex items-center gap-3 mb-4 ${preview ? '' : 'justify-center'}`}>
              <span className="brand-rule" aria-hidden="true" />
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-700">
                {isPast ? 'Past Events' : 'Upcoming Events'}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {isPast
                ? 'Shows Worth Remembering'
                : (preview ? 'Happening Near You' : "Discover What's Happening Near You")}
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              {isPast
                ? 'Relive cultural programs that have already taken their final bow.'
                : (preview
                  ? 'A curated glimpse of the latest shows. Explore the full calendar for more.'
                  : (
                    <>
                      Browse upcoming cultural programs and mark your interest.
                      {registeredUser
                        ? ' You are registered — just tap Interested on any event.'
                        : ' Register once to mark interest on any event.'}
                    </>
                  ))}
            </p>
          </div>
        )}

        {isLoading ? (
          <EventGridSkeleton count={skeletonCount} showAction />
        ) : events.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 sm:p-10 text-center max-w-lg mx-auto">
            {isPast ? (
              <Archive className="mx-auto h-10 w-10 text-gold-600" />
            ) : (
              <Users className="mx-auto h-10 w-10 text-gold-600" />
            )}
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">
              {isPast ? 'No past events yet' : 'No upcoming events yet'}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {isPast
                ? 'Past events will appear here once scheduled dates have passed.'
                : 'Register now and be the first to know when new events go live.'}
            </p>
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
              {isPast ? (
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-btn px-5 py-3 text-sm font-bold text-white"
                >
                  <CalendarDays className="h-4 w-4" />
                  Browse upcoming events
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onRegisterClick()}
                    className="inline-flex items-center gap-2 rounded-xl bg-gold-btn px-5 py-3 text-sm font-bold text-white"
                  >
                    Register for Updates
                  </button>
                  <Link
                    to="/archives"
                    className="inline-flex items-center gap-2 rounded-xl border border-gold-500/25 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-amber-50/60"
                  >
                    <Archive className="h-4 w-4" />
                    View past events
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 animate-fade-in">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isInterested={Boolean(interestedMap[event.id])}
                  isSubmitting={submittingEventId === event.id}
                  onInterested={handleInterested}
                />
              ))}
            </div>

            {paginate && (
              <PaginationBar
                variant="public"
                pagination={pagination}
                page={page}
                onPageChange={handlePageChange}
                isLoading={isLoading}
              />
            )}

            {preview && (
              <div className="mt-10 sm:mt-12 flex flex-col items-center gap-4 text-center">
                {hasMoreEvents && (
                  <p className="text-sm font-semibold text-slate-500">
                    Showing {events.length} of {totalEvents} {isPast ? 'past' : 'upcoming'} events
                  </p>
                )}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                  <Link
                    to={viewAllHref}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-6 py-3.5 text-sm font-bold text-white shadow-md hover:shadow-lg transition-shadow"
                  >
                    {isPast ? (
                      <>
                        <Archive className="h-4 w-4" />
                        Browse all past events
                      </>
                    ) : (
                      <>
                        View all events
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
