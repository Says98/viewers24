import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Tag,
  Users
} from 'lucide-react';
import { checkEventInterestApi, fetchEventByIdApi } from '../api/eventApi';
import { EventInterestButton } from '../components/website/EventInterestButton';
import { EventShareButton } from '../components/website/EventShareButton';
import { EventDetailSkeleton } from '../components/website/skeletons/PublicSkeletons';
import { useToast } from '../context/ToastContext';
import { markInterestForStoredUser } from '../utils/eventInterest';
import { formatEventDateDisplay, getEventPath, isPastEvent } from '../utils/eventDisplay';
import { formatPrice } from '../utils/eventForm';

export const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { registeredUser, openRegistration } = useOutletContext();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInterested, setIsInterested] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const loadEvent = async () => {
      setIsLoading(true);

      try {
        const response = await fetchEventByIdApi(id);
        if (!isCancelled) {
          setEvent(response.data);
        }
      } catch {
        if (!isCancelled) {
          setEvent(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!event?.slug) return;
    const canonicalPath = getEventPath(event);
    if (id !== event.slug) {
      navigate(canonicalPath, { replace: true });
    }
  }, [event, id, navigate]);

  useEffect(() => {
    if (!registeredUser?.whatsappNumber || !event?.id) {
      setIsInterested(false);
      return undefined;
    }

    let isCancelled = false;

    const loadInterest = async () => {
      try {
        const response = await checkEventInterestApi(event.id, registeredUser.whatsappNumber);
        if (!isCancelled) {
          setIsInterested(Boolean(response.interested));
        }
      } catch {
        if (!isCancelled) {
          setIsInterested(false);
        }
      }
    };

    loadInterest();

    return () => {
      isCancelled = true;
    };
  }, [event?.id, registeredUser]);

  const handleInterested = useCallback(async () => {
    if (!event) return;

    if (isPastEvent(event)) {
      toast.info('This event has already ended.');
      return;
    }

    if (!registeredUser) {
      openRegistration(event);
      return;
    }

    if (isInterested) {
      toast.success(`You are already interested in "${event.title}".`);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await markInterestForStoredUser(event.id);
      setIsInterested(true);

      if (response.alreadyInterested) {
        toast.success(`You are already interested in "${event.title}".`);
      } else {
        toast.success(`Your interest in "${event.title}" has been recorded!`);
      }
    } catch (error) {
      if (error.code === 'REGISTRATION_REQUIRED') {
        toast.info('Please register to show interest in events.');
        openRegistration(event);
        return;
      }
      toast.error(error.message || 'Could not mark your interest. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [event, isInterested, openRegistration, registeredUser, toast]);

  if (isLoading) {
    return <EventDetailSkeleton />;
  }

  if (!event) {
    return (
      <main className="flex-1 pt-public-nav pb-16 px-4 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Event not found</h1>
        <p className="mt-2 text-slate-600">This event may have been removed or is no longer available.</p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-btn px-5 py-3 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </button>
          <button
            type="button"
            onClick={() => navigate('/archives')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700"
          >
            Browse Archives
          </button>
        </div>
      </main>
    );
  }

  const displayDate = formatEventDateDisplay(event.eventDate);
  const genreLabel = event.genre === 'other' ? event.genreOther : event.genre;
  const past = isPastEvent(event);
  const eventsListHref = past ? '/archives' : '/events';
  const backLabel = past ? 'Archives' : 'All Events';

  return (
    <main className="flex-1 pb-16 sm:pb-20 animate-fade-in">
      <div className="relative h-[42vh] sm:h-[50vh] min-h-[280px] overflow-hidden">
        {event.thumbnailImage ? (
          <img
            src={event.thumbnailImage}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full bg-slate-200" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#fdfbf7] via-slate-900/50 to-slate-900/30" />
        <div className="absolute inset-x-0 top-public-nav">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <Link
              to={eventsListHref}
              className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-slate-800 shadow-md hover:bg-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-10">
        <article className="glass-panel rounded-3xl overflow-hidden border border-gold-500/20 shadow-xl">
          <div className="p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  <Tag className="h-3.5 w-3.5" />
                  {genreLabel}
                </span>
                {past && (
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-extrabold uppercase text-slate-700">
                    Past Event
                  </span>
                )}
                {!past && event.isFreeEntry && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase text-emerald-800">
                    Free Entry
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {event.title}
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                <p className={`flex items-center gap-2 rounded-xl bg-white/80 border border-slate-100 px-4 py-3 ${past ? 'sm:col-span-2' : ''}`}>
                  <CalendarDays className="h-4 w-4 text-gold-600 shrink-0" />
                  {displayDate}{event.dayOfEvent ? ` · ${event.dayOfEvent}` : ''}
                </p>
                {!past && event.startTime && event.endTime && (
                  <p className="flex items-center gap-2 rounded-xl bg-white/80 border border-slate-100 px-4 py-3">
                    <Clock3 className="h-4 w-4 text-gold-600 shrink-0" />
                    {String(event.startTime).slice(0, 5)} – {String(event.endTime).slice(0, 5)}
                  </p>
                )}
                <p className="flex items-center gap-2 rounded-xl bg-white/80 border border-slate-100 px-4 py-3 sm:col-span-2">
                  <MapPin className="h-4 w-4 text-gold-600 shrink-0" />
                  {event.location}, {event.city}
                </p>
              </div>
            </div>

            {!past && !event.isFreeEntry && (
              <p className="text-lg font-extrabold text-amber-900">
                {formatPrice(event.discountedTicketPrice || event.originalTicketPrice, event.isFreeEntry)}
              </p>
            )}

            {event.description && (
              <div className="prose prose-slate max-w-none">
                <h2 className="text-lg font-extrabold text-slate-900 mb-2">About this event</h2>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>
            )}

            {event.artists?.length > 0 && (
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-gold-600" />
                  Artists
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {event.artists.map((artist) => (
                    <div key={artist.id} className="rounded-2xl border border-slate-100 bg-white/80 overflow-hidden text-center">
                      {artist.image ? (
                        <img
                          src={artist.image}
                          alt={artist.name}
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <div className="aspect-square bg-slate-100" />
                      )}
                      <p className="px-3 py-3 text-sm font-bold text-slate-800">{artist.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 max-w-md flex flex-col sm:flex-row gap-3">
              {past ? (
                <p className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-600">
                  This event has already ended.
                </p>
              ) : (
                <div className="flex-1">
                  <EventInterestButton
                    size="lg"
                    isInterested={isInterested}
                    isSubmitting={isSubmitting}
                    onClick={handleInterested}
                  />
                </div>
              )}
              <EventShareButton event={event} size="lg" variant="solid" className="sm:w-auto w-full" />
            </div>
          </div>
        </article>
      </div>
    </main>
  );
};
