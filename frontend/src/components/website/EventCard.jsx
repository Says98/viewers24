import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin } from 'lucide-react';
import { EventInterestButton } from './EventInterestButton';
import { EventShareButton } from './EventShareButton';
import { formatEventDateDisplay, getEventPath, isPastEvent } from '../../utils/eventDisplay';

export const EventCard = ({
  event,
  isInterested,
  isSubmitting,
  onInterested
}) => {
  const displayDate = formatEventDateDisplay(event.eventDate);
  const displayDay = event.dayOfEvent || '';
  const past = isPastEvent(event);
  const eventPath = getEventPath(event);

  return (
    <article className="glass-card rounded-2xl overflow-hidden group flex flex-col h-full">
      <Link
        to={eventPath}
        className="block flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 rounded-t-2xl"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 to-amber-50">
          {event.thumbnailImage ? (
            <img
              src={event.thumbnailImage}
              alt={event.title}
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${
                past ? 'saturate-[0.8]' : ''
              }`}
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400 text-sm font-medium">
              No image
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/35 to-transparent transition-opacity duration-300" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-gold-500/10 via-transparent to-amber-200/10" />

          {past && (
            <span className="absolute top-3 left-3 rounded-full bg-slate-950/65 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white backdrop-blur-md ring-1 ring-white/20">
              Past
            </span>
          )}

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-100 backdrop-blur-sm mb-2.5 ring-1 ring-white/10">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-gold-400" />
              <span className="line-clamp-1">
                {displayDate}
                {displayDay ? ` · ${displayDay}` : ''}
              </span>
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
              {event.title}
            </h3>
            {(event.city || event.location) && (
              <p className="mt-2 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/80 line-clamp-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                {[event.location, event.city].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>
      </Link>

      {!past && (
        <div className="p-4 pt-3 mt-auto bg-gradient-to-b from-white to-amber-50/30 flex gap-2.5">
          <div className="flex-1 min-w-0">
            <EventInterestButton
              isInterested={isInterested}
              isSubmitting={isSubmitting}
              onClick={(eventClick) => {
                eventClick.stopPropagation();
                onInterested(event);
              }}
            />
          </div>
          <EventShareButton event={event} size="icon" variant="solid" className="shrink-0" />
        </div>
      )}

      {past && (
        <div className="p-4 pt-3 mt-auto flex gap-2.5">
          <Link
            to={eventPath}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-gold-500/20 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:border-gold-500/40 hover:bg-amber-50/50 transition-colors"
          >
            View details
          </Link>
          <EventShareButton event={event} size="icon" variant="solid" className="shrink-0" />
        </div>
      )}
    </article>
  );
};
