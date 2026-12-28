const { pool } = require('../config/db');

const DELETED_PLACEHOLDER = '[deleted]';

const mapComment = (row, replies = []) => {
  const isDeleted = Boolean(row.deleted_at);

  return {
    id: row.id,
    eventId: row.event_id,
    parentId: row.parent_id || null,
    body: isDeleted ? DELETED_PLACEHOLDER : row.body,
    isEdited: Boolean(row.is_edited),
    isDeleted,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    author: isDeleted
      ? null
      : {
          id: row.author_id,
          name: row.author_name
        },
    replyCount: Number(row.reply_count || replies.length || 0),
    replies
  };
};

class EventCommentModel {
  static async create({ eventId, submissionId, body, parentId = null }) {
    if (parentId) {
      const parent = await EventCommentModel.findById(parentId);
      if (!parent || parent.eventId !== Number(eventId)) {
        const error = new Error('Parent comment not found for this event');
        error.statusCode = 400;
        error.errors = { parentId: 'Parent comment not found for this event' };
        throw error;
      }
      if (parent.parentId) {
        const error = new Error('Replies to replies are not allowed');
        error.statusCode = 400;
        error.errors = { parentId: 'Only one level of replies is allowed' };
        throw error;
      }
      if (parent.isDeleted) {
        const error = new Error('Cannot reply to a deleted comment');
        error.statusCode = 400;
        error.errors = { parentId: 'Cannot reply to a deleted comment' };
        throw error;
      }
    }

    const [result] = await pool.execute(
      `INSERT INTO event_comments (event_id, submission_id, parent_id, body)
       VALUES (?, ?, ?, ?)`,
      [eventId, submissionId, parentId || null, body]
    );

    return EventCommentModel.findById(result.insertId);
  }

  static async findById(commentId) {
    const [rows] = await pool.execute(
      `SELECT
        c.*,
        s.id AS author_id,
        s.name AS author_name,
        (
          SELECT COUNT(*)
          FROM event_comments r
          WHERE r.parent_id = c.id AND r.deleted_at IS NULL
        ) AS reply_count
      FROM event_comments c
      INNER JOIN submissions s ON s.id = c.submission_id
      WHERE c.id = ?
      LIMIT 1`,
      [commentId]
    );

    if (!rows[0]) return null;
    return mapComment(rows[0]);
  }

  static async findRepliesByParentId(parentId) {
    const [rows] = await pool.execute(
      `SELECT
        c.*,
        s.id AS author_id,
        s.name AS author_name,
        0 AS reply_count
      FROM event_comments c
      INNER JOIN submissions s ON s.id = c.submission_id
      WHERE c.parent_id = ?
        AND c.deleted_at IS NULL
      ORDER BY c.created_at ASC`,
      [parentId]
    );

    return rows.map((row) => mapComment(row));
  }

  static async findByEventId(eventId, { page = 1, limit = 10, sort = 'newest' } = {}) {
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const currentLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * currentLimit;
    const orderDirection = sort === 'oldest' ? 'ASC' : 'DESC';

    const visibilityClause = `
      WHERE c.event_id = ?
        AND c.parent_id IS NULL
        AND (
          c.deleted_at IS NULL
          OR EXISTS (
            SELECT 1
            FROM event_comments r
            WHERE r.parent_id = c.id AND r.deleted_at IS NULL
          )
        )
    `;

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM event_comments c
       ${visibilityClause}`,
      [eventId]
    );
    const total = countRows[0] ? Number(countRows[0].total) : 0;

    const [rows] = await pool.query(
      `SELECT
        c.*,
        s.id AS author_id,
        s.name AS author_name,
        (
          SELECT COUNT(*)
          FROM event_comments r
          WHERE r.parent_id = c.id AND r.deleted_at IS NULL
        ) AS reply_count
      FROM event_comments c
      INNER JOIN submissions s ON s.id = c.submission_id
      ${visibilityClause}
      ORDER BY c.created_at ${orderDirection}
      LIMIT ? OFFSET ?`,
      [eventId, currentLimit, offset]
    );

    const comments = [];
    for (const row of rows) {
      const replies = await EventCommentModel.findRepliesByParentId(row.id);
      comments.push(mapComment(row, replies));
    }

    const totalPages = Math.ceil(total / currentLimit) || 1;

    return {
      rows: comments,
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

  static async updateBody(commentId, submissionId, body) {
    const existing = await EventCommentModel.findById(commentId);
    if (!existing) return { notFound: true };
    if (existing.isDeleted) return { deleted: true };
    if (existing.author?.id !== submissionId) return { forbidden: true };

    await pool.execute(
      `UPDATE event_comments
       SET body = ?, is_edited = 1
       WHERE id = ? AND submission_id = ? AND deleted_at IS NULL`,
      [body, commentId, submissionId]
    );

    return {
      updated: true,
      comment: await EventCommentModel.findById(commentId)
    };
  }

  static async softDelete(commentId, { submissionId = null, asAdmin = false } = {}) {
    const [rows] = await pool.execute(
      `SELECT id, submission_id, deleted_at
       FROM event_comments
       WHERE id = ?
       LIMIT 1`,
      [commentId]
    );

    if (!rows[0]) return { notFound: true };
    if (rows[0].deleted_at) return { alreadyDeleted: true };

    if (!asAdmin && Number(rows[0].submission_id) !== Number(submissionId)) {
      return { forbidden: true };
    }

    await pool.execute(
      `UPDATE event_comments
       SET deleted_at = CURRENT_TIMESTAMP
       WHERE id = ? AND deleted_at IS NULL`,
      [commentId]
    );

    return {
      deleted: true,
      comment: await EventCommentModel.findById(commentId)
    };
  }

  static async countByEventId(eventId) {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM event_comments
       WHERE event_id = ? AND deleted_at IS NULL`,
      [eventId]
    );
    return rows[0] ? Number(rows[0].total) : 0;
  }
}

module.exports = EventCommentModel;
