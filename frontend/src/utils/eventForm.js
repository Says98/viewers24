export const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;
export const MAX_ARTIST_IMAGE_SIZE = 3 * 1024 * 1024;

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

export const formatDateForInput = (value) => {
  if (!value) return '';
  const str = String(value).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
};

export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getYesterdayDateString = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return getLocalDateString(date);
};

export const formatTimeForInput = (timeValue) => {
  if (!timeValue) return '';
  const match = String(timeValue).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return '';
  return `${String(match[1]).padStart(2, '0')}:${match[2]}`;
};

export const getDayOfWeek = (dateValue) => {
  if (!dateValue) return '';
  const normalizedDate = formatDateForInput(dateValue);
  if (!normalizedDate) return '';
  const date = new Date(`${normalizedDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return DAYS_OF_WEEK[date.getDay()];
};

export const formatPrice = (value, isFreeEntry) => {
  if (isFreeEntry) return 'Free Entry';
  if (value === null || value === undefined || value === '') return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
};

export const validateWebpFile = (file, maxSize, label) => {
  if (!file) return `${label} is required`;

  if (file.type !== 'image/webp' || !file.name.toLowerCase().endsWith('.webp')) {
    return `${label} must be a WebP image (.webp)`;
  }

  if (file.size > maxSize) {
    return `${label} must be ${Math.round(maxSize / (1024 * 1024))}MB or smaller`;
  }

  return '';
};

export const buildEventFormData = (form, { isEdit = false, replaceArtists = false, isArchive = false } = {}) => {
  const payload = new FormData();

  payload.append('title', form.title.trim());
  const cleanSlug = slugify(form.slug);
  if (cleanSlug) {
    payload.append('slug', cleanSlug);
  }
  payload.append('eventDate', formatDateForInput(form.eventDate));
  payload.append('description', form.description.trim());
  payload.append('genre', form.genre);
  payload.append('location', form.location.trim());
  payload.append('city', form.city);
  payload.append('isPublished', String(form.isPublished));

  if (isArchive) {
    payload.append('isFreeEntry', 'true');
  } else {
    payload.append('isFreeEntry', String(form.isFreeEntry));
    payload.append('startTime', formatTimeForInput(form.startTime));
    payload.append('endTime', formatTimeForInput(form.endTime));

    if (!form.isFreeEntry) {
      payload.append('originalTicketPrice', form.originalTicketPrice);
      if (form.discountedTicketPrice) {
        payload.append('discountedTicketPrice', form.discountedTicketPrice);
      }
    }
  }

  if (form.genre === 'other') {
    payload.append('genreOther', form.genreOther.trim());
  }

  const artistsPayload = form.artists.map((artist) => ({ name: artist.name.trim() }));
  payload.append('artists', JSON.stringify(artistsPayload));

  if (form.thumbnailFile) {
    payload.append('thumbnailImage', form.thumbnailFile);
  }

  if (isEdit && replaceArtists) {
    payload.append('replaceArtists', 'true');
    form.artists.forEach((artist) => {
      if (artist.imageFile) {
        payload.append('artistImages', artist.imageFile);
      }
    });
  } else if (!isEdit) {
    form.artists.forEach((artist) => {
      payload.append('artistImages', artist.imageFile);
    });
  }

  return payload;
};

export const emptyArtist = () => ({
  name: '',
  imageFile: null,
  imagePreview: '',
  existingImage: ''
});

export const emptyEventForm = () => ({
  title: '',
  slug: '',
  description: '',
  eventDate: '',
  isFreeEntry: false,
  originalTicketPrice: '',
  discountedTicketPrice: '',
  genre: '',
  genreOther: '',
  location: '',
  city: '',
  startTime: '',
  endTime: '',
  isPublished: true,
  thumbnailFile: null,
  thumbnailPreview: '',
  existingThumbnail: '',
  artists: [emptyArtist()]
});

export const slugify = (value) => {
  const slug = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 200);

  return slug;
};

/** Soft sanitize while typing — keeps trailing hyphens so multi-word slugs can be entered */
export const sanitizeSlugInput = (value) => String(value || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/-{2,}/g, '-')
  .replace(/^-+/, '')
  .slice(0, 200);
