import { formatDateForInput } from './eventForm';

export const formatEventDateDisplay = (dateValue) => {
  const normalized = formatDateForInput(dateValue);
  if (!normalized) return '';

  const date = new Date(`${normalized}T12:00:00`);
  if (Number.isNaN(date.getTime())) return normalized;

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const getEventTimingStatus = (event) => {
  if (event?.status === 'past' || event?.status === 'upcoming') {
    return event.status;
  }

  const normalized = formatDateForInput(event?.eventDate);
  if (!normalized) return 'upcoming';

  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  return normalized < todayStr ? 'past' : 'upcoming';
};

export const isPastEvent = (event) => getEventTimingStatus(event) === 'past';

export const getEventPath = (event) => {
  const key = event?.slug || event?.id;
  return key ? `/events/${key}` : '/events';
};

export const getEventShareUrl = (event) => {
  if (typeof window === 'undefined') {
    return getEventPath(event);
  }
  return `${window.location.origin}${getEventPath(event)}`;
};

export const shareEvent = async (event) => {
  const url = getEventShareUrl(event);
  const title = event?.title || 'Event';
  const text = `Check out this event: ${title}`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return { method: 'native' };
    } catch (error) {
      if (error?.name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(url);
    return { method: 'clipboard' };
  }

  return { method: 'fallback', url };
};