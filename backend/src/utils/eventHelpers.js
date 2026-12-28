const { DAYS_OF_WEEK } = require('../constants/events');

const normalizeEventDate = (value) => {
  if (value === undefined || value === null || value === '') return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const str = String(value).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
};

const normalizeTime = (value) => {
  if (value === undefined || value === null || value === '') return null;

  const str = String(value).trim();
  const match = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;

  const hours = String(match[1]).padStart(2, '0');
  const minutes = match[2];
  const seconds = match[3] || '00';
  return `${hours}:${minutes}:${seconds}`;
};

const getDayOfWeek = (dateInput) => {
  const normalizedDate = normalizeEventDate(dateInput);
  if (!normalizedDate) return null;

  const date = new Date(`${normalizedDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return DAYS_OF_WEEK[date.getDay()];
};

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes'].includes(normalized)) return true;
    if (['false', '0', 'no'].includes(normalized)) return false;
  }
  return Boolean(value);
};

const parseArtistsPayload = (rawValue) => {
  if (!rawValue) return [];

  let parsed = rawValue;
  if (typeof rawValue === 'string') {
    try {
      parsed = JSON.parse(rawValue);
    } catch {
      throw new Error('Artists must be a valid JSON array');
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Artists must be provided as an array');
  }

  return parsed.map((artist, index) => {
    if (!artist || typeof artist !== 'object') {
      throw new Error(`Artist at index ${index} must be an object`);
    }

    const name = artist.name != null ? String(artist.name).trim() : '';
    if (!name) {
      throw new Error(`Artist name is required at index ${index}`);
    }

    return { name };
  });
};

const normalizeWhatsappNumber = (value) => {
  if (value == null) return '';
  return String(value).trim().replace(/\s+/g, '');
};

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getEventTimingStatus = (eventDate) => {
  const normalized = normalizeEventDate(eventDate);
  if (!normalized) return 'upcoming';
  return normalized < getTodayDateString() ? 'past' : 'upcoming';
};

const slugify = (value) => {
  const slug = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 200);

  return slug || 'event';
};

module.exports = {
  normalizeEventDate,
  normalizeTime,
  getDayOfWeek,
  parseBoolean,
  parseArtistsPayload,
  normalizeWhatsappNumber,
  getTodayDateString,
  getEventTimingStatus,
  slugify
};
