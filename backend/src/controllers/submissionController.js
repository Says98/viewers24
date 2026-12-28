const SubmissionModel = require('../models/submissionModel');
const { toFilterList } = require('../utils/queryFilters');

/**
 * Public: restore an existing registration by WhatsApp number (cross-browser).
 * Returns only session fields needed by the client.
 */
const lookupSubmission = async (req, res, next) => {
  try {
    const { whatsapp_number } = req.body;
    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);

    if (!submission) {
      return res.status(404).json({
        success: false,
        found: false,
        message: 'No registration found for this WhatsApp number. Please register as a new viewer.'
      });
    }

    return res.status(200).json({
      success: true,
      found: true,
      message: 'Welcome back! Your registration was found.',
      data: {
        id: submission.id,
        name: submission.name,
        whatsapp_number: submission.whatsapp_number
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handle new user submission (upsert by WhatsApp — no duplicate rows)
 */
const createSubmission = async (req, res, next) => {
  try {
    const { name, who_are_you, whatsapp_number, age, residential_area, pincode, referral_source, referral_detail, interests, interest_other } = req.body;

    const payload = {
      name,
      who_are_you,
      whatsapp_number,
      age,
      residential_area,
      pincode,
      referral_source,
      referral_detail,
      interests,
      interest_other
    };

    const existing = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (existing) {
      const updated = await SubmissionModel.updateById(existing.id, payload);
      return res.status(200).json({
        success: true,
        alreadyRegistered: true,
        message: 'Welcome back! You were already registered — your details have been updated.',
        data: updated
      });
    }

    const newSubmission = await SubmissionModel.create(payload);

    return res.status(201).json({
      success: true,
      alreadyRegistered: false,
      message: 'Form submitted successfully!',
      data: newSubmission
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all submissions with filtering by age range, search term, sorting, and pagination
 */
const getAllSubmissions = async (req, res, next) => {
  try {
    const { minAge, maxAge, search, interest, referral_source, who_are_you, sortBy, order, page, limit } = req.query;

    const result = await SubmissionModel.findAll({
      minAge,
      maxAge,
      search,
      interests: toFilterList(interest),
      referralSources: toFilterList(referral_source),
      whoAreYou: toFilterList(who_are_you),
      sortBy,
      order,
      page,
      limit
    });

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      pagination: result.pagination,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single submission details
 */
const getSubmissionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const submission = await SubmissionModel.findById(id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: `Submission with ID ${id} not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete submission entry
 */
const deleteSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await SubmissionModel.deleteById(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Submission with ID ${id} not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Submission deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get aggregated statistics for Admin Dashboard
 */
const getSubmissionStats = async (req, res, next) => {
  try {
    const stats = await SubmissionModel.getStats();

    return res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  lookupSubmission,
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  deleteSubmission,
  getSubmissionStats
};
