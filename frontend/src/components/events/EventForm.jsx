import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  ImagePlus,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Tag,
  Trash2,
  Users
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  buildEventFormData,
  emptyArtist,
  emptyEventForm,
  formatDateForInput,
  formatTimeForInput,
  getDayOfWeek,
  getLocalDateString,
  getYesterdayDateString,
  MAX_ARTIST_IMAGE_SIZE,
  MAX_THUMBNAIL_SIZE,
  slugify,
  sanitizeSlugInput,
  validateWebpFile
} from '../../utils/eventForm';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20';
const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700';

const Section = ({ title, description, children }) => (
  <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
    <div>
      <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
    </div>
    {children}
  </section>
);

const FieldError = ({ message }) => (
  message ? <p className="mt-1 text-xs font-semibold text-rose-600">{message}</p> : null
);

export const EventForm = ({
  mode = 'create',
  variant = 'events',
  initialData = null,
  meta = { genres: [], cities: [] },
  onSubmit
}) => {
  const toast = useToast();
  const isEdit = mode === 'edit';
  const isArchive = variant === 'archives';
  const listPath = isArchive ? '/admin/archives' : '/admin/events';
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const [form, setForm] = useState(emptyEventForm());
  const [errors, setErrors] = useState({});
  const [replaceArtists, setReplaceArtists] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slugManual, setSlugManual] = useState(false);

  useEffect(() => {
    if (!initialData) return;

    setSlugManual(Boolean(initialData.slug));
    setForm({
      title: initialData.title || '',
      slug: initialData.slug || '',
      description: initialData.description || '',
      eventDate: formatDateForInput(initialData.eventDate),
      isFreeEntry: Boolean(initialData.isFreeEntry),
      originalTicketPrice: initialData.originalTicketPrice ?? '',
      discountedTicketPrice: initialData.discountedTicketPrice ?? '',
      genre: initialData.genre || '',
      genreOther: initialData.genreOther || '',
      location: initialData.location || '',
      city: initialData.city || '',
      startTime: formatTimeForInput(initialData.startTime),
      endTime: formatTimeForInput(initialData.endTime),
      isPublished: Boolean(initialData.isPublished),
      thumbnailFile: null,
      thumbnailPreview: '',
      existingThumbnail: initialData.thumbnailImage || '',
      artists: (initialData.artists || []).map((artist) => ({
        name: artist.name || '',
        imageFile: null,
        imagePreview: '',
        existingImage: artist.image || ''
      }))
    });
  }, [initialData]);

  const dayPreview = useMemo(() => getDayOfWeek(form.eventDate), [form.eventDate]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugManual ? prev.slug : slugify(value)
    }));
    setErrors((prev) => ({ ...prev, title: '', slug: '' }));
  };

  const handleSlugChange = (value) => {
    setSlugManual(true);
    updateField('slug', sanitizeSlugInput(value));
  };

  const handleSlugBlur = () => {
    updateField('slug', slugify(form.slug));
  };

  const updateArtist = (index, patch) => {
    setForm((prev) => ({
      ...prev,
      artists: prev.artists.map((artist, i) => (i === index ? { ...artist, ...patch } : artist))
    }));
    setErrors((prev) => ({ ...prev, [`artist_${index}`]: '', artists: '' }));
  };

  const addArtist = () => {
    setForm((prev) => ({ ...prev, artists: [...prev.artists, emptyArtist()] }));
  };

  const removeArtist = (index) => {
    setForm((prev) => ({
      ...prev,
      artists: prev.artists.length > 1 ? prev.artists.filter((_, i) => i !== index) : prev.artists
    }));
  };

  const handleThumbnailChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateWebpFile(file, MAX_THUMBNAIL_SIZE, 'Thumbnail image');
    if (error) {
      setErrors((prev) => ({ ...prev, thumbnailImage: error }));
      return;
    }

    updateField('thumbnailFile', file);
    updateField('thumbnailPreview', URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, thumbnailImage: '' }));
  };

  const handleArtistImageChange = (index, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateWebpFile(file, MAX_ARTIST_IMAGE_SIZE, `Artist ${index + 1} image`);
    if (error) {
      setErrors((prev) => ({ ...prev, [`artist_${index}`]: error }));
      return;
    }

    updateArtist(index, {
      imageFile: file,
      imagePreview: URL.createObjectURL(file)
    });
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.title.trim()) nextErrors.title = 'Event title is required';
    const cleanSlug = slugify(form.slug);
    if (form.slug.trim() && !cleanSlug) {
      nextErrors.slug = 'Use lowercase letters, numbers, and hyphens only';
    } else if (cleanSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      nextErrors.slug = 'Use lowercase letters, numbers, and hyphens only';
    }
    if (!form.eventDate) {
      nextErrors.eventDate = 'Event date is required';
    } else if (isArchive && form.eventDate >= today) {
      nextErrors.eventDate = 'Archive event date must be in the past';
    } else if (!isArchive && !isEdit && form.eventDate < today) {
      nextErrors.eventDate = 'Event date cannot be in the past';
    }
    if (!form.description.trim()) nextErrors.description = 'Description is required';
    if (!form.genre) nextErrors.genre = 'Genre is required';
    if (form.genre === 'other' && !form.genreOther.trim()) nextErrors.genreOther = 'Please specify the genre';
    if (!form.location.trim()) nextErrors.location = 'Location is required';
    if (!form.city) nextErrors.city = 'City is required';

    if (!isArchive) {
      if (!form.startTime) nextErrors.startTime = 'Start time is required';
      if (!form.endTime) nextErrors.endTime = 'End time is required';
      if (form.startTime && form.endTime && form.endTime <= form.startTime) {
        nextErrors.endTime = 'End time must be after start time';
      }

      if (!form.isFreeEntry) {
        if (!form.originalTicketPrice) nextErrors.originalTicketPrice = 'Original ticket price is required';
        if (
          form.discountedTicketPrice &&
          Number(form.discountedTicketPrice) > Number(form.originalTicketPrice)
        ) {
          nextErrors.discountedTicketPrice = 'Discounted price cannot exceed original price';
        }
      }
    }

    if (!isEdit && !form.thumbnailFile) {
      nextErrors.thumbnailImage = 'Thumbnail image is required';
    }

    if (!form.artists.length) {
      nextErrors.artists = 'At least one artist is required';
    }

    form.artists.forEach((artist, index) => {
      if (!artist.name.trim()) {
        nextErrors[`artist_name_${index}`] = 'Artist name is required';
      }

      if (!isEdit || replaceArtists) {
        if (!artist.imageFile) {
          nextErrors[`artist_${index}`] = 'Artist WebP image is required';
        }
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildEventFormData(form, { isEdit, replaceArtists, isArchive });
      await onSubmit(payload);
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
      }
      toast.error(error.message || 'Failed to save event');
    } finally {
      setIsSubmitting(false);
    }
  };

  const thumbnailSrc = form.thumbnailPreview || form.existingThumbnail;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {isArchive ? 'Back to Archives' : 'Back to Events'}
        </Link>

        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => updateField('isPublished', e.target.checked)}
            className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
          />
          {isArchive ? 'Publish to Archives' : 'Publish event'}
        </label>
      </div>

      <Section
        title="Basic Information"
        description={isArchive
          ? 'Archive entries appear on the public Archives page. Use a past event date.'
          : 'Core event details shown on the public listing.'}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={labelClass}>Event Title</label>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder={isArchive ? 'e.g. Diwali Cultural Night 2024' : 'e.g. Mumbai Cultural Night 2026'}
            />
            <FieldError message={errors.title} />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>URL Slug</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="shrink-0 text-xs sm:text-sm font-semibold text-slate-500">
                /events/
              </span>
              <input
                className={inputClass}
                value={form.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                onBlur={handleSlugBlur}
                placeholder="e.g. ovi-kavita-gappagoshti"
                spellCheck={false}
                autoComplete="off"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Shareable link path. Leave blank to auto-generate from the title
              {form.slug ? ` · Preview: /events/${form.slug}` : ''}.
            </p>
            <FieldError message={errors.slug} />
          </div>

          <div>
            <label className={labelClass}>Event Date</label>
            <input
              type="date"
              className={inputClass}
              value={form.eventDate}
              max={isArchive ? yesterday : undefined}
              min={!isArchive && !isEdit ? today : undefined}
              onChange={(e) => updateField('eventDate', e.target.value)}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              {isArchive
                ? 'Must be a past date so the event appears in Archives.'
                : 'Upcoming events cannot use a past date.'}
            </p>
            <FieldError message={errors.eventDate} />
          </div>

          <div>
            <label className={labelClass}>Day Of Event</label>
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
              <CalendarDays className="h-4 w-4" />
              {dayPreview || 'Select a date'}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              rows={5}
              className={inputClass}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe the event experience, lineup, and highlights..."
            />
            <FieldError message={errors.description} />
          </div>
        </div>
      </Section>

      <Section title="Event Thumbnail" description="Upload a WebP image only. Max 5MB.">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-dashed border-gold-500/40 bg-white">
            {thumbnailSrc ? (
              <img src={thumbnailSrc} alt="Event thumbnail preview" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                <ImagePlus className="h-8 w-8" />
                <span className="text-xs font-semibold">No thumbnail selected</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className={`${inputClass} flex cursor-pointer items-center justify-center gap-2 border-dashed font-bold text-gold-700 hover:bg-amber-50`}>
              <ImagePlus className="h-4 w-4" />
              {isEdit ? 'Replace thumbnail (optional)' : 'Upload thumbnail (.webp)'}
              <input type="file" accept="image/webp,.webp" className="hidden" onChange={handleThumbnailChange} />
            </label>
            <FieldError message={errors.thumbnailImage} />
            <p className="text-xs text-slate-500">Recommended ratio 4:3. Only `.webp` files are accepted.</p>
          </div>
        </div>
      </Section>

      {!isArchive && (
        <Section title="Pricing" description="Set ticket pricing or mark the event as free entry.">
          <label className="mb-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
            <input
              type="checkbox"
              checked={form.isFreeEntry}
              onChange={(e) => updateField('isFreeEntry', e.target.checked)}
              className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
            />
            Free Entry Event
          </label>

          {!form.isFreeEntry && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Original Ticket Price (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className={inputClass}
                  value={form.originalTicketPrice}
                  onChange={(e) => updateField('originalTicketPrice', e.target.value)}
                  placeholder="999"
                />
                <FieldError message={errors.originalTicketPrice} />
              </div>
              <div>
                <label className={labelClass}>Discounted Ticket Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={form.discountedTicketPrice}
                  onChange={(e) => updateField('discountedTicketPrice', e.target.value)}
                  placeholder="Optional"
                />
                <FieldError message={errors.discountedTicketPrice} />
              </div>
            </div>
          )}
        </Section>
      )}

      <Section
        title={isArchive ? 'Location & Details' : 'Location & Schedule'}
        description={isArchive ? 'Where this past event took place.' : undefined}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Genre</label>
            <select className={inputClass} value={form.genre} onChange={(e) => updateField('genre', e.target.value)}>
              <option value="">Select genre</option>
              {meta.genres.map((genre) => (
                <option key={genre} value={genre}>{genre === 'other' ? 'Other' : genre}</option>
              ))}
            </select>
            <FieldError message={errors.genre} />
          </div>

          {form.genre === 'other' && (
            <div>
              <label className={labelClass}>Specify Genre</label>
              <input
                className={inputClass}
                value={form.genreOther}
                onChange={(e) => updateField('genreOther', e.target.value)}
                placeholder="Enter custom genre"
              />
              <FieldError message={errors.genreOther} />
            </div>
          )}

          <div className="md:col-span-2">
            <label className={labelClass}>Venue / Location</label>
            <input
              className={inputClass}
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="Hall name, address, landmark"
            />
            <FieldError message={errors.location} />
          </div>

          <div className={isArchive ? 'md:col-span-2' : ''}>
            <label className={labelClass}>City</label>
            <select className={inputClass} value={form.city} onChange={(e) => updateField('city', e.target.value)}>
              <option value="">Select city</option>
              {meta.cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <FieldError message={errors.city} />
          </div>

          {!isArchive && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Start Time</label>
                <div className="relative">
                  <Clock3 className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="time"
                    className={`${inputClass} pl-10`}
                    value={form.startTime}
                    onChange={(e) => updateField('startTime', e.target.value)}
                  />
                </div>
                <FieldError message={errors.startTime} />
              </div>
              <div>
                <label className={labelClass}>End Time</label>
                <div className="relative">
                  <Clock3 className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="time"
                    className={`${inputClass} pl-10`}
                    value={form.endTime}
                    onChange={(e) => updateField('endTime', e.target.value)}
                  />
                </div>
                <FieldError message={errors.endTime} />
              </div>
            </div>
          )}
        </div>
      </Section>

      <Section
        title="Artists"
        description={isEdit ? 'Enable artist replacement to upload new WebP images for all artists.' : 'Add one or more performing artists with WebP images.'}
      >
        {isEdit && (
          <label className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
            <input
              type="checkbox"
              checked={replaceArtists}
              onChange={(e) => setReplaceArtists(e.target.checked)}
              className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
            />
            Replace all artists and images
          </label>
        )}

        <div className="space-y-4">
          {form.artists.map((artist, index) => {
            const imageSrc = artist.imagePreview || artist.existingImage;
            return (
              <div key={`artist-${index}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Users className="h-4 w-4 text-gold-600" />
                    Artist {index + 1}
                  </div>
                  {form.artists.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArtist(index)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-4">
                  <div className="h-28 w-full md:w-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {imageSrc ? (
                      <img src={imageSrc} alt={`Artist ${index + 1}`} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className={labelClass}>Artist Name</label>
                      <input
                        className={inputClass}
                        value={artist.name}
                        onChange={(e) => updateArtist(index, { name: e.target.value })}
                        placeholder="Artist name"
                      />
                      <FieldError message={errors[`artist_name_${index}`]} />
                    </div>

                    {(!isEdit || replaceArtists) && (
                      <div>
                        <label className={`${inputClass} flex cursor-pointer items-center justify-center gap-2 border-dashed text-sm font-bold text-gold-700 hover:bg-amber-50`}>
                          <ImagePlus className="h-4 w-4" />
                          Upload artist image (.webp)
                          <input
                            type="file"
                            accept="image/webp,.webp"
                            className="hidden"
                            onChange={(e) => handleArtistImageChange(index, e)}
                          />
                        </label>
                        <FieldError message={errors[`artist_${index}`]} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <FieldError message={errors.artists} />

        <button
          type="button"
          onClick={addArtist}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Add Another Artist
        </button>
      </Section>

      <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
        <Link
          to={listPath}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-5 py-3 text-sm font-bold text-white shadow-md disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Saving...
            </>
          ) : (
            <>
              {isEdit ? <Save className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {isEdit
                ? (isArchive ? 'Update Archive Event' : 'Update Event')
                : (isArchive ? 'Add to Archives' : 'Create Event')}
            </>
          )}
        </button>
      </div>
    </form>
  );
};
