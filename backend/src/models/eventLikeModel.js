const { pool } = require('../config/db');

const mapLiker = (row) => ({
  id: row.id,
  name: row.name,
  likedAt: row.liked_at
});

class EventLikeModel {
  static async addLike(eventId, submissionId) {
    const query = `
      INSERT INTO event_likes (event_id, submission_id)
      VALUES (?, ?)
    `;

    try {
      const [result] = await pool.execute(query, [eventId, submissionId]);
      return {
        id: result.insertId,
        eventId: Number(eventId),
        submissionId,
        created: true
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return {
          eventId: Number(eventId),
          submissionId,
          created: false,
          alreadyLiked: true
        };
      }
      throw error;
    }
  }

  static async removeLike(eventId, submissionId) {
    const [result] = await pool.execute(
      'DELETE FROM event_likes WHERE event_id = ? AND submission_id = ?',
      [eventId, submissionId]
    );
    return result.affectedRows > 0;
  }

  static async isLiked(eventId, submissionId) {
    const [rows] = await pool.execute(
      'SELECT id FROM event_likes WHERE event_id = ? AND submission_id = ? LIMIT 1',
      [eventId, submissionId]
    );
    return rows.length > 0;
  }

  static async countByEventId(eventId) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM event_likes WHERE event_id = ?',
      [eventId]
    );
    return rows[0] ? Number(rows[0].total) : 0;
  }

  static async findLikersByEventId(eventId, { page = 1, limit = 10 } = {}) {
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const currentLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * currentLimit;

    const [countRows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM event_likes WHERE event_id = ?',
      [eventId]
    );
    const total = countRows[0] ? Number(countRows[0].total) : 0;

    const [rows] = await pool.query(
      `SELECT
        s.id,
        s.name,
        el.created_at AS liked_at
      FROM event_likes el
      INNER JOIN submissions s ON s.id = el.submission_id
      WHERE el.event_id = ?
      ORDER BY el.created_at DESC
      LIMIT ? OFFSET ?`,
      [eventId, currentLimit, offset]
    );

    const totalPages = Math.ceil(total / currentLimit) || 1;

    return {
      rows: rows.map(mapLiker),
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
}

module.exports = EventLikeModel;
