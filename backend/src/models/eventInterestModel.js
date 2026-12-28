const { pool } = require('../config/db');

const parseInterests = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  const raw = Buffer.isBuffer(value) ? value.toString() : value;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return String(raw)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
};

const mapInterestedUser = (row) => ({
  id: row.id,
  name: row.name,
  whatsappNumber: row.whatsapp_number,
  age: row.age,
  residentialArea: row.residential_area,
  pincode: row.pincode,
  referralSource: row.referral_source || '',
  referralDetail: row.referral_detail || '',
  interests: parseInterests(row.interests),
  interestOther: row.interest_other || '',
  registeredAt: row.registered_at,
  interestedAt: row.interested_at
});

class EventInterestModel {
  static async addInterest(eventId, submissionId) {
    const query = `
      INSERT INTO event_interests (event_id, submission_id)
      VALUES (?, ?)
    `;

    try {
      const [result] = await pool.execute(query, [eventId, submissionId]);
      return {
        id: result.insertId,
        eventId,
        submissionId,
        created: true
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return {
          eventId,
          submissionId,
          created: false,
          alreadyInterested: true
        };
      }
      throw error;
    }
  }

  static async isInterested(eventId, submissionId) {
    const [rows] = await pool.execute(
      'SELECT id FROM event_interests ei WHERE ei.event_id = ? AND ei.submission_id = ? LIMIT 1',
      [eventId, submissionId]
    );
    return rows.length > 0;
  }

  static async removeInterest(eventId, submissionId) {
    const [result] = await pool.execute(
      'DELETE FROM event_interests WHERE event_id = ? AND submission_id = ?',
      [eventId, submissionId]
    );
    return result.affectedRows > 0;
  }

  static async findInterestedUsersByEventId(eventId, { page = 1, limit = 10, search = '' } = {}) {
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const currentLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const offset = (currentPage - 1) * currentLimit;

    let whereClause = ' WHERE ei.event_id = ?';
    const params = [eventId];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      whereClause += ` AND (
        s.name LIKE ? OR
        s.whatsapp_number LIKE ? OR
        s.residential_area LIKE ? OR
        s.pincode LIKE ?
      )`;
      params.push(term, term, term, term);
    }

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM event_interests ei
      INNER JOIN submissions s ON s.id = ei.submission_id
      ${whereClause}
    `;

    const [countRows] = await pool.execute(countQuery, params);
    const total = countRows[0] ? Number(countRows[0].total) : 0;

    const dataQuery = `
      SELECT
        s.id,
        s.name,
        s.whatsapp_number,
        s.age,
        s.residential_area,
        s.pincode,
        s.referral_source,
        s.referral_detail,
        s.interests,
        s.interest_other,
        s.created_at AS registered_at,
        ei.created_at AS interested_at
      FROM event_interests ei
      INNER JOIN submissions s ON s.id = ei.submission_id
      ${whereClause}
      ORDER BY ei.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query(dataQuery, [...params, currentLimit, offset]);
    const totalPages = Math.ceil(total / currentLimit) || 1;

    return {
      rows: rows.map(mapInterestedUser),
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

module.exports = EventInterestModel;
