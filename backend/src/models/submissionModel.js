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

const mapSubmission = (row) => {
  if (!row) return null;
  return {
    ...row,
    interests: parseInterests(row.interests),
    interest_other: row.interest_other || ''
  };
};

class SubmissionModel {
  /**
   * Create a new form submission with pincode, referral, and interest information
   */
  static async create({
    name,
    who_are_you = '',
    whatsapp_number,
    age,
    residential_area,
    pincode,
    referral_source = '',
    referral_detail = '',
    interests = [],
    interest_other = ''
  }) {
    const normalizedInterests = Array.isArray(interests) ? interests : [];
    const hasOther = normalizedInterests.includes('other');
    const query = `
      INSERT INTO submissions (name, who_are_you, whatsapp_number, age, residential_area, pincode, referral_source, referral_detail, interests, interest_other)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      name.trim(),
      (who_are_you || '').trim(),
      whatsapp_number.trim(),
      parseInt(age, 10),
      residential_area.trim(),
      pincode.trim(),
      (referral_source || '').trim(),
      (referral_detail || '').trim(),
      JSON.stringify(normalizedInterests),
      hasOther ? (interest_other || '').trim() : ''
    ]);

    return {
      id: result.insertId,
      name: name.trim(),
      who_are_you: (who_are_you || '').trim(),
      whatsapp_number: whatsapp_number.trim(),
      age: parseInt(age, 10),
      residential_area: residential_area.trim(),
      pincode: pincode.trim(),
      referral_source: (referral_source || '').trim(),
      referral_detail: (referral_detail || '').trim(),
      interests: normalizedInterests,
      interest_other: hasOther ? (interest_other || '').trim() : '',
      created_at: new Date()
    };
  }

  /**
   * Find submissions with filtering, age range, search, sorting, and pagination
   */
  static async findAll({ minAge, maxAge, search, interests, referralSources, whoAreYou, sortBy = 'created_at', order = 'DESC', page, limit } = {}) {
    let whereClause = ` WHERE 1=1`;
    const params = [];

    const interestList = Array.isArray(interests)
      ? interests.map((item) => String(item).trim()).filter(Boolean)
      : [];
    const referralList = Array.isArray(referralSources)
      ? referralSources.map((item) => String(item).trim()).filter(Boolean)
      : [];
    const whoAreYouList = Array.isArray(whoAreYou)
      ? whoAreYou.map((item) => String(item).trim()).filter(Boolean)
      : [];

    // Filter by Min Age
    if (minAge !== undefined && minAge !== null && minAge !== '') {
      whereClause += ` AND age >= ?`;
      params.push(parseInt(minAge, 10));
    }

    // Filter by Max Age
    if (maxAge !== undefined && maxAge !== null && maxAge !== '') {
      whereClause += ` AND age <= ?`;
      params.push(parseInt(maxAge, 10));
    }

    // Filter by one or more interests (match any selected)
    if (interestList.length === 1) {
      whereClause += ` AND interests LIKE ?`;
      params.push(`%"${interestList[0]}"%`);
    } else if (interestList.length > 1) {
      const placeholders = interestList.map(() => 'interests LIKE ?').join(' OR ');
      whereClause += ` AND (${placeholders})`;
      interestList.forEach((item) => params.push(`%"${item}"%`));
    }

    // Filter by one or more referral sources (match any selected)
    if (referralList.length === 1) {
      whereClause += ` AND referral_source = ?`;
      params.push(referralList[0]);
    } else if (referralList.length > 1) {
      const placeholders = referralList.map(() => '?').join(', ');
      whereClause += ` AND referral_source IN (${placeholders})`;
      params.push(...referralList);
    }

    // Filter by one or more "who are you" values (match any selected)
    if (whoAreYouList.length === 1) {
      whereClause += ` AND who_are_you = ?`;
      params.push(whoAreYouList[0]);
    } else if (whoAreYouList.length > 1) {
      const placeholders = whoAreYouList.map(() => '?').join(', ');
      whereClause += ` AND who_are_you IN (${placeholders})`;
      params.push(...whoAreYouList);
    }

    // Search by Name, WhatsApp number, Who are you, Residential Area, Pincode, Referral Source, Referral Detail, or Interests
    if (search && search.trim() !== '') {
      whereClause += ` AND (name LIKE ? OR who_are_you LIKE ? OR whatsapp_number LIKE ? OR residential_area LIKE ? OR pincode LIKE ? OR referral_source LIKE ? OR referral_detail LIKE ? OR interests LIKE ? OR interest_other LIKE ?)`;
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Get total matching count for pagination
    const countQuery = `SELECT COUNT(*) AS total FROM submissions${whereClause}`;
    const [countRows] = await pool.execute(countQuery, params);
    const total = countRows[0] ? Number(countRows[0].total) : 0;

    // Whitelist allowed sort columns
    const allowedSortColumns = ['id', 'name', 'who_are_you', 'age', 'residential_area', 'pincode', 'referral_source', 'created_at'];
    const validSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const validOrder = String(order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let dataQuery = `SELECT * FROM submissions${whereClause} ORDER BY ${validSortBy} ${validOrder}`;

    if (page !== undefined || limit !== undefined) {
      const currentPage = Math.max(1, parseInt(page || 1, 10));
      const currentLimit = Math.max(1, parseInt(limit || 10, 10));
      const offset = (currentPage - 1) * currentLimit;

      dataQuery += ` LIMIT ? OFFSET ?`;
      const [rows] = await pool.query(dataQuery, [...params, currentLimit, offset]);

      const totalPages = Math.ceil(total / currentLimit) || 1;

      return {
        rows: rows.map(mapSubmission),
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

    const [rows] = await pool.execute(dataQuery, params);
    return {
      rows: rows.map(mapSubmission),
      pagination: {
        total,
        page: 1,
        limit: total,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false
      }
    };
  }

  /**
   * Find single submission by ID
   */
  static async findById(id) {
    const query = `SELECT * FROM submissions WHERE id = ?`;
    const [rows] = await pool.execute(query, [id]);
    return mapSubmission(rows[0] || null);
  }

  /**
   * Find submission by WhatsApp number (normalized match)
   */
  static async findByWhatsappNumber(whatsappNumber) {
    const normalized = String(whatsappNumber || '').trim().replace(/\s+/g, '');
    const withoutPlus = normalized.startsWith('+') ? normalized.slice(1) : normalized;

    const query = `
      SELECT * FROM submissions
      WHERE whatsapp_number = ? OR whatsapp_number = ? OR whatsapp_number = ?
      ORDER BY id DESC
      LIMIT 1
    `;

    const [rows] = await pool.execute(query, [
      normalized,
      withoutPlus,
      `+${withoutPlus}`
    ]);

    return mapSubmission(rows[0] || null);
  }

  /**
   * Update an existing submission by ID (used when the same WhatsApp re-registers)
   */
  static async updateById(id, {
    name,
    who_are_you = '',
    whatsapp_number,
    age,
    residential_area,
    pincode,
    referral_source = '',
    referral_detail = '',
    interests = [],
    interest_other = ''
  }) {
    const normalizedInterests = Array.isArray(interests) ? interests : [];
    const hasOther = normalizedInterests.includes('other');
    const query = `
      UPDATE submissions
      SET name = ?, who_are_you = ?, whatsapp_number = ?, age = ?, residential_area = ?, pincode = ?,
          referral_source = ?, referral_detail = ?, interests = ?, interest_other = ?
      WHERE id = ?
    `;

    await pool.execute(query, [
      name.trim(),
      (who_are_you || '').trim(),
      whatsapp_number.trim(),
      parseInt(age, 10),
      residential_area.trim(),
      pincode.trim(),
      (referral_source || '').trim(),
      (referral_detail || '').trim(),
      JSON.stringify(normalizedInterests),
      hasOther ? (interest_other || '').trim() : '',
      id
    ]);

    return SubmissionModel.findById(id);
  }

  /**
   * Delete submission by ID
   */
  static async deleteById(id) {
    const query = `DELETE FROM submissions WHERE id = ?`;
    const [result] = await pool.execute(query, [id]);
    return result.affectedRows > 0;
  }

  /**
   * Calculate summary statistics for Admin dashboard
   */
  static async getStats() {
    const statsQuery = `
      SELECT 
        COUNT(*) AS total_submissions,
        ROUND(AVG(age), 1) AS avg_age,
        MIN(age) AS min_age,
        MAX(age) AS max_age,
        SUM(CASE WHEN age < 18 THEN 1 ELSE 0 END) AS count_under_18,
        SUM(CASE WHEN age BETWEEN 18 AND 35 THEN 1 ELSE 0 END) AS count_18_35,
        SUM(CASE WHEN age BETWEEN 36 AND 60 THEN 1 ELSE 0 END) AS count_36_60,
        SUM(CASE WHEN age > 60 THEN 1 ELSE 0 END) AS count_above_60
      FROM submissions
    `;

    const topAreaQuery = `
      SELECT residential_area, COUNT(*) as area_count 
      FROM submissions 
      GROUP BY residential_area 
      ORDER BY area_count DESC 
      LIMIT 1
    `;

    const [statsRows] = await pool.execute(statsQuery);
    const [topAreaRows] = await pool.execute(topAreaQuery);

    const stats = statsRows[0] || {};
    const topArea = topAreaRows[0] ? topAreaRows[0].residential_area : 'N/A';

    return {
      totalSubmissions: Number(stats.total_submissions || 0),
      avgAge: Number(stats.avg_age || 0),
      minAge: stats.min_age !== null ? Number(stats.min_age) : 0,
      maxAge: stats.max_age !== null ? Number(stats.max_age) : 0,
      topArea,
      ageDistribution: {
        under18: Number(stats.count_under_18 || 0),
        age18to35: Number(stats.count_18_35 || 0),
        age36to60: Number(stats.count_36_60 || 0),
        above60: Number(stats.count_above_60 || 0)
      }
    };
  }
}

module.exports = SubmissionModel;
