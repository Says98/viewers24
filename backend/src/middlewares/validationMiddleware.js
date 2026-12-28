const { body, query, validationResult } = require('express-validator');
const { REFERRAL_SOURCES, REFERRAL_SOURCES_WITHOUT_DETAIL } = require('../constants/referrals');
const { WHO_ARE_YOU_OPTIONS } = require('../constants/whoAreYou');
const { toFilterList } = require('../utils/queryFilters');

const ALLOWED_INTERESTS = [
  'Marathi Drama',
  'Orchestra',
  'Singing Show',
  'Cultural Programs',
  'Fashion Show',
  'Podcast',
  'Flash Mob',
  'Karaoke Show',
  'Standup Comedy',
  'Kavi Sammelan',
  'other'
];

// Validation rules for Form Submission
const validateSubmission = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),

  body('who_are_you')
    .trim()
    .notEmpty().withMessage('Please select who you are')
    .isIn(WHO_ARE_YOU_OPTIONS).withMessage('Please select a valid option for who you are'),

  body('whatsapp_number')
    .trim()
    .notEmpty().withMessage('WhatsApp number is required')
    .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)'),

  body('age')
    .notEmpty().withMessage('Age is required')
    .isInt({ min: 1, max: 120 }).withMessage('Age must be a valid number between 1 and 120'),

  body('residential_area')
    .trim()
    .notEmpty().withMessage('Residential area is required')
    .isLength({ min: 2, max: 255 }).withMessage('Residential area must be between 2 and 255 characters'),

  body('pincode')
    .trim()
    .notEmpty().withMessage('Pincode is required')
    .matches(/^[0-9]{6}$/).withMessage('Pincode must be a valid 6-digit number (e.g. 400001)'),

  body('referral_source')
    .trim()
    .notEmpty().withMessage('Please select how you heard about us')
    .isIn(REFERRAL_SOURCES).withMessage('Please select a valid option from the dropdown'),

  body('referral_detail')
    .custom((value, { req }) => {
      const source = req.body.referral_source;
      if (source && !REFERRAL_SOURCES_WITHOUT_DETAIL.includes(source)) {
        if (!value || !value.trim()) {
          throw new Error('Please provide the details requested for the selected referral source');
        }
      }
      if (value && String(value).trim().length > 255) {
        throw new Error('Referral details must be 255 characters or less');
      }
      return true;
    }),

  body('interests')
    .isArray({ min: 1 }).withMessage('Please select at least one interest')
    .custom((value) => {
      if (!Array.isArray(value) || !value.every((item) => ALLOWED_INTERESTS.includes(item))) {
        throw new Error('Please select valid interests from the list');
      }
      return true;
    }),

  body('interest_other')
    .custom((value, { req }) => {
      const selected = Array.isArray(req.body.interests) ? req.body.interests : [];
      if (selected.includes('other')) {
        if (!value || !String(value).trim()) {
          throw new Error('Please specify your other interest');
        }
        if (String(value).trim().length > 255) {
          throw new Error('Other interest must be 255 characters or less');
        }
      }
      return true;
    }),

  // Validation Result Middleware
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().reduce((acc, err) => {
        acc[err.path] = err.msg;
        return acc;
      }, {});

      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: formattedErrors
      });
    }
    next();
  }
];

// Validation rules for returning-user WhatsApp lookup
const validateLookup = [
  body('whatsapp_number')
    .trim()
    .notEmpty().withMessage('WhatsApp number is required')
    .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().reduce((acc, err) => {
        acc[err.path] = err.msg;
        return acc;
      }, {});

      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: formattedErrors
      });
    }
    next();
  }
];

// Validation rules for Admin Query Parameters
const validateQueryParams = [
  query('minAge')
    .optional()
    .isInt({ min: 0 }).withMessage('Min age must be a positive integer'),

  query('maxAge')
    .optional()
    .isInt({ min: 0 }).withMessage('Max age must be a positive integer'),

  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be an integer greater than or equal to 1'),

  query('limit')
    .optional()
    .isInt({ min: 1 }).withMessage('Limit must be an integer greater than or equal to 1'),

  query('interest')
    .optional()
    .custom((value) => {
      const items = toFilterList(value);
      if (items.some((item) => !ALLOWED_INTERESTS.includes(item))) {
        throw new Error('Please select a valid interest filter');
      }
      return true;
    }),

  query('referral_source')
    .optional()
    .custom((value) => {
      const items = toFilterList(value);
      if (items.some((item) => !REFERRAL_SOURCES.includes(item))) {
        throw new Error('Please select a valid referral source filter');
      }
      return true;
    }),

  query('who_are_you')
    .optional()
    .custom((value) => {
      const items = toFilterList(value);
      if (items.some((item) => !WHO_ARE_YOU_OPTIONS.includes(item))) {
        throw new Error('Please select a valid who are you filter');
      }
      return true;
    }),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array().map(e => e.msg)
      });
    }
    next();
  }
];

module.exports = {
  validateSubmission,
  validateLookup,
  validateQueryParams
};
