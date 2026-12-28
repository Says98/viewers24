const { pool } = require('../config/db');
const {
  normalizeEventDate,
  normalizeTime,
  getEventTimingStatus,
  slugify
} = require('../utils/eventHelpers');

const mapArtist = (row) => ({
  id: row.id,
  name: row.name,
  image: row.image_path
});

const mapEvent = (row, artists = []) => {
  const eventDate = normalizeEventDate(row.event_date);

  return {
    id: row.id,
    title: row.title,
    slug: row.slug || null,
    thumbnailImage: row.thumbnail_image,
    eventDate,
    dayOfEvent: row.day_of_event,
    description: row.description,
    isFreeEntry: Boolean(row.is_free_entry),
    originalTicketPrice: row.original_ticket_price !== null ? Number(row.original_ticket_price) : null,
    discountedTicketPrice: row.discounted_ticket_price !== null ? Number(row.discounted_ticket_price) : null,
    genre: row.genre,
    genreOther: row.genre_other || null,
    location: row.location,
    city: row.city,
    startTime: normalizeTime(row.start_time),
    endTime: normalizeTime(row.end_time),
    isPublished: Boolean(row.is_published),
    status: getEventTimingStatus(eventDate),
    interestedCount: Number(row.interested_count || 0),
    likeCount: Number(row.like_count || 0),
    commentCount: Number(row.comment_count || 0),
    artists,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const engagementCountSelect = `
  (
    SELECT COUNT(*) FROM event_interests ei WHERE ei.event_id = e.id
  ) AS interested_count,
  (
    SELECT COUNT(*) FROM event_likes el WHERE el.event_id = e.id
  ) AS like_count,
  (
    SELECT COUNT(*) FROM event_comments ec
    WHERE ec.event_id = e.id AND ec.deleted_at IS NULL
  ) AS comment_count
`;

class EventModel {
  static async slugExists(slug, excludeId = null, connection = pool) {
    let query = 'SELECT id FROM events WHERE slug = ?';
    const params = [slug];

    if (excludeId != null) {
      query += ' AND id <> ?';
      params.push(excludeId);
    }

    query += ' LIMIT 1';
    const [rows] = await connection.execute(query, params);
    return rows.length > 0;
  }

  static async generateUniqueSlug(title, excludeId = null, connection = pool) {
    const baseSlug = slugify(title);
    let candidate = baseSlug;
    let suffix = 2;

    while (await EventModel.slugExists(candidate, excludeId, connection)) {
      candidate = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  static async assertSlugAvailable(slug, excludeId = null, connection = pool) {
    if (!slug) return;
    if (await EventModel.slugExists(slug, excludeId, connection)) {
      const error = new Error('This slug is already used by another event');
      error.statusCode = 400;
      error.errors = { slug: 'This slug is already used by another event' };
      throw error;
    }
  }

  static async create(eventData, artistsData, connection = null) {
    const db = connection || pool;
    const slug = eventData.slug || await EventModel.generateUniqueSlug(eventData.title, null, db);

    if (eventData.slug) {
      await EventModel.assertSlugAvailable(slug, null, db);
    }

    const query = `
      INSERT INTO events (
        title, slug, thumbnail_image, thumbnail_public_id, event_date, day_of_event, description,
        is_free_entry, original_ticket_price, discounted_ticket_price,
        genre, genre_other, location, city, start_time, end_time, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(query, [
      eventData.title,
      slug,
      eventData.thumbnail_image,
      eventData.thumbnail_public_id,
      eventData.event_date,
      eventData.day_of_event,
      eventData.description,
      eventData.is_free_entry ? 1 : 0,
      eventData.is_free_entry ? null : eventData.original_ticket_price,
      eventData.is_free_entry ? null : eventData.discounted_ticket_price,
      eventData.genre,
      eventData.genre === 'other' ? eventData.genre_other : null,
      eventData.location,
      eventData.city,
      eventData.start_time,
      eventData.end_time,
      eventData.is_published ? 1 : 0
    ]);

    const eventId = result.insertId;
    const artists = await EventModel.attachArtists(eventId, artistsData, db);
    return EventModel.findById(eventId, { includeUnpublished: true }, db, artists);
  }

  static async attachArtists(eventId, artistsData, connection = pool) {
    const createdArtists = [];

    for (let index = 0; index < artistsData.length; index += 1) {
      const artist = artistsData[index];
      const [artistResult] = await connection.execute(
        'INSERT INTO artists (name, image_path, image_public_id) VALUES (?, ?, ?)',
        [artist.name, artist.image_path, artist.image_public_id]
      );

      const artistId = artistResult.insertId;
      await connection.execute(
        'INSERT INTO event_artists (event_id, artist_id, display_order) VALUES (?, ?, ?)',
        [eventId, artistId, index]
      );

      createdArtists.push({
        id: artistId,
        name: artist.name,
        image_path: artist.image_path,
        image_public_id: artist.image_public_id
      });
    }

    return createdArtists;
  }

  static async findById(id, { includeUnpublished = false } = {}, connection = null, prefetchedArtists = null) {
    const db = connection || pool;
    let query = `
      SELECT e.*, ${engagementCountSelect}
      FROM events e
      WHERE e.id = ?
    `;

    if (!includeUnpublished) {
      query += ' AND e.is_published = 1';
    }

    const [rows] = await db.execute(query, [id]);
    if (!rows[0]) return null;

    const artists = prefetchedArtists || await EventModel.getArtistsByEventId(id, db);
    return mapEvent(rows[0], artists.map(mapArtist));
  }

  static async findBySlug(slug, { includeUnpublished = false } = {}, connection = null) {
    const db = connection || pool;
    let query = `
      SELECT e.*, ${engagementCountSelect}
      FROM events e
      WHERE e.slug = ?
    `;

    if (!includeUnpublished) {
      query += ' AND e.is_published = 1';
    }

    const [rows] = await db.execute(query, [slug]);
    if (!rows[0]) return null;

    const artists = await EventModel.getArtistsByEventId(rows[0].id, db);
    return mapEvent(rows[0], artists.map(mapArtist));
  }

  static async findBySlugOrId(slugOrId, options = {}, connection = null) {
    const value = String(slugOrId || '').trim();
    if (!value) return null;

    if (/^\d+$/.test(value)) {
      const byId = await EventModel.findById(Number(value), options, connection);
      if (byId) return byId;
    }

    return EventModel.findBySlug(value, options, connection);
  }

  static async getArtistsByEventId(eventId, connection = pool) {
    const [rows] = await connection.execute(
      `SELECT a.*
       FROM artists a
       INNER JOIN event_artists ea ON ea.artist_id = a.id
       WHERE ea.event_id = ?
       ORDER BY ea.display_order ASC, a.id ASC`,
      [eventId]
    );
    return rows;
  }

  static async findAll({
    page = 1,
    limit = 10,
    city,
    genre,
    search,
    status = 'upcoming',
    upcoming,
    includeUnpublished = false
  } = {}) {
    const currentPage = Math.max(1, parseInt(page, 10));
    const currentLimit = Math.max(1, Math.min(100, parseInt(limit, 10)));
    const offset = (currentPage - 1) * currentLimit;

    let timingStatus = 'upcoming';
    if (status === 'past' || status === 'upcoming' || status === 'all') {
      timingStatus = status;
    } else if (upcoming === false || upcoming === 'false') {
      timingStatus = 'all';
    } else if (upcoming === true || upcoming === 'true') {
      timingStatus = 'upcoming';
    }

    let whereClause = ' WHERE 1=1';
    const params = [];

    if (!includeUnpublished) {
      whereClause += ' AND e.is_published = 1';
    }

    if (city) {
      whereClause += ' AND e.city = ?';
      params.push(city);
    }

    if (genre) {
      whereClause += ' AND e.genre = ?';
      params.push(genre);
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      whereClause += ' AND (e.title LIKE ? OR e.location LIKE ? OR e.city LIKE ?)';
      params.push(term, term, term);
    }

    if (timingStatus === 'upcoming') {
      whereClause += ' AND e.event_date >= CURDATE()';
    } else if (timingStatus === 'past') {
      whereClause += ' AND e.event_date < CURDATE()';
    }

    const orderClause = timingStatus === 'past'
      ? 'ORDER BY e.event_date DESC, e.start_time DESC'
      : 'ORDER BY e.event_date ASC, e.start_time ASC';

    const countQuery = `SELECT COUNT(*) AS total FROM events e${whereClause}`;
    const [countRows] = await pool.execute(countQuery, params);
    const total = countRows[0] ? Number(countRows[0].total) : 0;

    const dataQuery = `
      SELECT e.*, ${engagementCountSelect}
      FROM events e
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(dataQuery, [...params, currentLimit, offset]);
    const events = [];

    for (const row of rows) {
      const artists = await EventModel.getArtistsByEventId(row.id);
      events.push(mapEvent(row, artists.map(mapArtist)));
    }

    const totalPages = Math.ceil(total / currentLimit) || 1;

    return {
      rows: events,
      pagination: {
        total,
        page: currentPage,
        limit: currentLimit,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1
      }
    };
  }

  static async update(id, eventData, artistsData = null, connection = null) {
    const db = connection || pool;

    // Keep slug stable for shared links unless explicitly provided
    let slug = eventData.slug;
    if (!slug) {
      const [existingRows] = await db.execute('SELECT slug FROM events WHERE id = ? LIMIT 1', [id]);
      slug = existingRows[0]?.slug || await EventModel.generateUniqueSlug(eventData.title, id, db);
    } else {
      await EventModel.assertSlugAvailable(slug, id, db);
    }

    const query = `
      UPDATE events SET
        title = ?,
        slug = ?,
        thumbnail_image = ?,
        thumbnail_public_id = ?,
        event_date = ?,
        day_of_event = ?,
        description = ?,
        is_free_entry = ?,
        original_ticket_price = ?,
        discounted_ticket_price = ?,
        genre = ?,
        genre_other = ?,
        location = ?,
        city = ?,
        start_time = ?,
        end_time = ?,
        is_published = ?
      WHERE id = ?
    `;

    const [result] = await db.execute(query, [
      eventData.title,
      slug,
      eventData.thumbnail_image,
      eventData.thumbnail_public_id,
      eventData.event_date,
      eventData.day_of_event,
      eventData.description,
      eventData.is_free_entry ? 1 : 0,
      eventData.is_free_entry ? null : eventData.original_ticket_price,
      eventData.is_free_entry ? null : eventData.discounted_ticket_price,
      eventData.genre,
      eventData.genre === 'other' ? eventData.genre_other : null,
      eventData.location,
      eventData.city,
      eventData.start_time,
      eventData.end_time,
      eventData.is_published ? 1 : 0,
      id
    ]);

    if (result.affectedRows === 0) {
      return null;
    }

    if (artistsData) {
      await EventModel.replaceArtists(id, artistsData, db);
    }

    return EventModel.findById(id, { includeUnpublished: true }, db);
  }

  static async replaceArtists(eventId, artistsData, connection = pool) {
    const existingArtists = await EventModel.getArtistsByEventId(eventId, connection);
    const removedPublicIds = existingArtists
      .map((artist) => artist.image_public_id)
      .filter(Boolean);
    const existingArtistIds = existingArtists.map((artist) => artist.id);

    await connection.execute('DELETE FROM event_artists WHERE event_id = ?', [eventId]);

    if (existingArtistIds.length > 0) {
      const placeholders = existingArtistIds.map(() => '?').join(', ');
      await connection.execute(`DELETE FROM artists WHERE id IN (${placeholders})`, existingArtistIds);
    }

    await EventModel.attachArtists(eventId, artistsData, connection);
    return removedPublicIds;
  }

  static async getCloudinaryAssetsByEventId(id, connection = pool) {
    const [eventRows] = await connection.execute(
      'SELECT thumbnail_public_id FROM events WHERE id = ?',
      [id]
    );

    if (!eventRows[0]) return null;

    const artistRows = await EventModel.getArtistsByEventId(id, connection);

    return {
      thumbnailPublicId: eventRows[0].thumbnail_public_id,
      artistPublicIds: artistRows.map((artist) => artist.image_public_id).filter(Boolean)
    };
  }

  static async deleteById(id, connection = null) {
    const db = connection || pool;
    const assets = await EventModel.getCloudinaryAssetsByEventId(id, db);
    const event = await EventModel.findById(id, { includeUnpublished: true }, db);
    if (!event || !assets) return null;

    const artistRows = await EventModel.getArtistsByEventId(id, db);
    await db.execute('DELETE FROM event_comments WHERE event_id = ? AND parent_id IS NOT NULL', [id]);
    await db.execute('DELETE FROM event_comments WHERE event_id = ?', [id]);
    await db.execute('DELETE FROM event_likes WHERE event_id = ?', [id]);
    await db.execute('DELETE FROM event_interests WHERE event_id = ?', [id]);
    await db.execute('DELETE FROM event_artists WHERE event_id = ?', [id]);

    if (artistRows.length > 0) {
      const artistIds = artistRows.map((artist) => artist.id);
      const placeholders = artistIds.map(() => '?').join(', ');
      await db.execute(`DELETE FROM artists WHERE id IN (${placeholders})`, artistIds);
    }

    const [result] = await db.execute('DELETE FROM events WHERE id = ?', [id]);
    if (result.affectedRows === 0) return null;

    return {
      event,
      cloudinaryPublicIds: [
        assets.thumbnailPublicId,
        ...assets.artistPublicIds
      ].filter(Boolean)
    };
  }

  static async getInterestedUsers(eventId, options = {}) {
    const EventInterestModel = require('./eventInterestModel');
    return EventInterestModel.findInterestedUsersByEventId(eventId, options);
  }
}

module.exports = EventModel;
