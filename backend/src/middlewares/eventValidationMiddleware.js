const { body, param, query, validationResult } = require('express-validator');
const {
  EVENT_GENRES,
  EVENT_CITIES,
  MAX_ARTISTS_PER_EVENT,
  MAX_COMMENT_LENGTH
} = require('../constants/events');
const {
  parseBoolean,
  parseArtistsPayload,
  normalizeWhatsappNumber,
  normalizeEventDate,
  normalizeTime,
  slugify
} = require('../utils/eventHelpers');

const formatValidationErrors = (errors) => errors.array().reduce((acc, err) => {
  acc[err.path] = err.msg;
  return acc;
}, {});

const sendValidationError = (res, errors) => res.status(400).json({
  success: false,
  message: 'Validation failed. Please check your inputs.',
  errors: formatValidationErrors(errors)
});

const parseEventRequestBody = (req, res, next) => {
  try {
    const hasArtistsField = req.body.artists !== undefined && req.body.artists !== null && req.body.artists !== '';
    const isArchive = Boolean(req.isArchiveEvent);

    req.parsedEventBody = {
      title: req.body.title,
      slug: req.body.slug != null && String(req.body.slug).trim()
        ? slugify(req.body.slug)
        : null,
      eventDate: normalizeEventDate(req.body.eventDate),
      description: req.body.description,
      isFreeEntry: isArchive ? true : parseBoolean(req.body.isFreeEntry),
      originalTicketPrice: isArchive ? null : req.body.originalTicketPrice,
      discountedTicketPrice: isArchive ? null : req.body.discountedTicketPrice,
      genre: req.body.genre,
      genreOther: req.body.genreOther,
      location: req.body.location,
      city: req.body.city,
      startTime: isArchive ? null : normalizeTime(req.body.startTime),
      endTime: isArchive ? null : normalizeTime(req.body.endTime),
      isPublished: req.body.isPublished !== undefined ? parseBoolean(req.body.isPublished) : true,
      artists: hasArtistsField ? parseArtistsPayload(req.body.artists) : []
    };

    if (!req.parsedEventBody.eventDate) {
      throw new Error('Event date must be a valid date (YYYY-MM-DD)');
    }

    if (!isArchive && (!req.parsedEventBody.startTime || !req.parsedEventBody.endTime)) {
      throw new Error('Event start and end times must be valid (HH:MM or HH:MM:SS)');
    }

    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const markArchiveEventRequest = (req, res, next) => {
  req.isArchiveEvent = true;
  next();
};

const buildEventFieldValidators = ({
  requirePastDateCheck = true,
  requireArchiveDateCheck = false,
  requireArtists = true,
  includeScheduleAndPricing = true
} = {}) => {
  const validators = [
    body('title')
      .trim()
      .notEmpty().withMessage('Event title is required')
      .isLength({ min: 3, max: 255 }).withMessage('Event title must be between 3 and 255 characters'),

    body('slug')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ min: 2, max: 255 }).withMessage('Slug must be between 2 and 255 characters')
      .custom((value) => {
        const normalized = slugify(value);
        if (!normalized || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)) {
          throw new Error('Slug must use lowercase letters, numbers, and hyphens only');
        }
        return true;
      }),

    body('eventDate')
      .trim()
      .notEmpty().withMessage('Event date is required')
      .custom((value) => {
        if (!normalizeEventDate(value)) {
          throw new Error('Event date must be a valid date (YYYY-MM-DD)');
        }
        return true;
      }),

    body('description')
      .trim()
      .notEmpty().withMessage('Event description is required')
      .isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),

    body('genre')
      .trim()
      .notEmpty().withMessage('Genre is required')
      .isIn(EVENT_GENRES).withMessage('Please select a valid genre'),

    body('genreOther')
      .custom((value, { req }) => {
        if (req.body.genre === 'other') {
          if (!value || !String(value).trim()) {
            throw new Error('Please specify the genre when "other" is selected');
          }
          if (String(value).trim().length > 100) {
            throw new Error('Other genre must be 100 characters or less');
          }
        }
        return true;
      }),

    body('location')
      .trim()
      .notEmpty().withMessage('Location is required')
      .isLength({ min: 3, max: 500 }).withMessage('Location must be between 3 and 500 characters'),

    body('city')
      .trim()
      .notEmpty().withMessage('City is required')
      .isIn(EVENT_CITIES).withMessage('Please select a valid city')
  ];

  if (includeScheduleAndPricing) {
    validators.push(
      body('isFreeEntry')
        .custom((value) => {
          if (value === undefined || value === null || value === '') {
            throw new Error('Please specify whether the event has free entry');
          }
          return true;
        }),

      body('originalTicketPrice')
        .custom((value, { req }) => {
          const isFreeEntry = parseBoolean(req.body.isFreeEntry);
          if (isFreeEntry) return true;

          if (value === undefined || value === null || value === '') {
            throw new Error('Original ticket price is required when entry is not free');
          }

          const price = Number(value);
          if (Number.isNaN(price) || price <= 0) {
            throw new Error('Original ticket price must be a positive number');
          }
          if (price > 999999.99) {
            throw new Error('Original ticket price is too large');
          }
          return true;
        }),

      body('discountedTicketPrice')
        .optional({ values: 'null' })
        .custom((value, { req }) => {
          const isFreeEntry = parseBoolean(req.body.isFreeEntry);
          if (isFreeEntry || value === undefined || value === null || value === '') {
            return true;
          }

          const discounted = Number(value);
          const original = Number(req.body.originalTicketPrice);

          if (Number.isNaN(discounted) || discounted < 0) {
            throw new Error('Discounted ticket price must be a valid non-negative number');
          }
          if (!Number.isNaN(original) && discounted > original) {
            throw new Error('Discounted ticket price cannot be greater than original ticket price');
          }
          return true;
        }),

      body('startTime')
        .trim()
        .notEmpty().withMessage('Event start time is required')
        .custom((value) => {
          if (!normalizeTime(value)) {
            throw new Error('Start time must be in HH:MM or HH:MM:SS format');
          }
          return true;
        }),

      body('endTime')
        .trim()
        .notEmpty().withMessage('Event end time is required')
        .custom((value) => {
          if (!normalizeTime(value)) {
            throw new Error('End time must be in HH:MM or HH:MM:SS format');
          }
          return true;
        })
        .custom((value, { req }) => {
          const start = normalizeTime(req.body.startTime);
          const end = normalizeTime(value);
          if (!start || !end) return true;

          const toMinutes = (time) => {
            const [hours, minutes] = time.split(':').map(Number);
            return hours * 60 + minutes;
          };

          if (toMinutes(end) <= toMinutes(start)) {
            throw new Error('Event end time must be after start time');
          }
          return true;
        })
    );
  }

  if (requirePastDateCheck) {
    validators.push(
      body('eventDate').custom((value) => {
        const normalizedDate = normalizeEventDate(value);
        if (!normalizedDate) return true;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const eventDate = new Date(normalizedDate + 'T12:00:00');
        if (eventDate < today) {
          throw new Error('Event date cannot be in the past');
        }
        return true;
      })
    );
  }

  if (requireArchiveDateCheck) {
    validators.push(
      body('eventDate').custom((value) => {
        const normalizedDate = normalizeEventDate(value);
        if (!normalizedDate) return true;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const eventDate = new Date(normalizedDate + 'T12:00:00');
        if (eventDate >= today) {
          throw new Error('Archive event date must be in the past');
        }
        return true;
      })
    );
  }

  if (requireArtists) {
    validators.push(
      body('artists')
        .custom((value) => {
          const artists = parseArtistsPayload(value);
          if (artists.length < 1) {
            throw new Error('At least one artist is required');
          }
          if (artists.length > MAX_ARTISTS_PER_EVENT) {
            throw new Error('A maximum of ' + MAX_ARTISTS_PER_EVENT + ' artists is allowed per event');
          }

          const invalidName = artists.find((artist) => artist.name.length < 2 || artist.name.length > 150);
          if (invalidName) {
            throw new Error('Each artist name must be between 2 and 150 characters');
          }

          return true;
        })
    );
  }

  return validators;
};

const validateCreateEvent = [
  parseEventRequestBody,
  ...buildEventFieldValidators({ requirePastDateCheck: true, requireArtists: true }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }

    const artistImages = req.files?.artistImages || [];
    const artists = req.parsedEventBody.artists;

    if (!req.files?.thumbnailImage?.[0]) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: { thumbnailImage: 'Event thumbnail image is required' }
      });
    }

    if (artistImages.length !== artists.length) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: {
          artistImages: `Number of artist images (${artistImages.length}) must match number of artists (${artists.length})`
        }
      });
    }

    next();
  }
];

const validateCreateArchiveEvent = [
  markArchiveEventRequest,
  parseEventRequestBody,
  ...buildEventFieldValidators({
    requirePastDateCheck: false,
    requireArchiveDateCheck: true,
    requireArtists: true,
    includeScheduleAndPricing: false
  }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }

    const artistImages = req.files?.artistImages || [];
    const artists = req.parsedEventBody.artists;

    if (!req.files?.thumbnailImage?.[0]) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: { thumbnailImage: 'Event thumbnail image is required' }
      });
    }

    if (artistImages.length !== artists.length) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your inputs.',
        errors: {
          artistImages: `Number of artist images (${artistImages.length}) must match number of artists (${artists.length})`
        }
      });
    }

    next();
  }
];

const validateUpdateEvent = [
  parseEventRequestBody,
  param('id').isInt({ min: 1 }).withMessage('Event ID must be a valid positive integer'),
  ...buildEventFieldValidators({ requirePastDateCheck: false, requireArtists: false }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }

    const replaceArtists = parseBoolean(req.body.replaceArtists);
    const artistImages = req.files?.artistImages || [];
    const artists = req.parsedEventBody.artists;

    if (replaceArtists) {
      if (artists.length < 1) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed. Please check your inputs.',
          errors: { artists: 'At least one artist is required when replacing artists' }
        });
      }

      if (artistImages.length !== artists.length) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed. Please check your inputs.',
          errors: {
            artistImages: `Number of artist images (${artistImages.length}) must match number of artists (${artists.length})`
          }
        });
      }
    }

    next();
  }
];

const validateUpdateArchiveEvent = [
  markArchiveEventRequest,
  parseEventRequestBody,
  param('id').isInt({ min: 1 }).withMessage('Event ID must be a valid positive integer'),
  ...buildEventFieldValidators({
    requirePastDateCheck: false,
    requireArchiveDateCheck: true,
    requireArtists: false,
    includeScheduleAndPricing: false
  }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }

    const replaceArtists = parseBoolean(req.body.replaceArtists);
    const artistImages = req.files?.artistImages || [];
    const artists = req.parsedEventBody.artists;

    if (replaceArtists) {
      if (artists.length < 1) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed. Please check your inputs.',
          errors: { artists: 'At least one artist is required when replacing artists' }
        });
      }

      if (artistImages.length !== artists.length) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed. Please check your inputs.',
          errors: {
            artistImages: `Number of artist images (${artistImages.length}) must match number of artists (${artists.length})`
          }
        });
      }
    }

    next();
  }
];

const validateEventIdParam = [
  param('id').isInt({ min: 1 }).withMessage('Event ID must be a valid positive integer'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventSlugOrIdParam = [
  param('id')
    .trim()
    .notEmpty().withMessage('Event identifier is required')
    .isLength({ max: 255 }).withMessage('Event identifier is too long')
    .matches(/^[a-zA-Z0-9-]+$/).withMessage('Event identifier contains invalid characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventInterest = [
  body('whatsapp_number')
    .trim()
    .notEmpty().withMessage('WhatsApp number is required')
    .customSanitizer(normalizeWhatsappNumber)
    .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventListQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be an integer greater than or equal to 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('city').optional().isIn(EVENT_CITIES).withMessage('Please select a valid city filter'),
  query('genre').optional().isIn(EVENT_GENRES).withMessage('Please select a valid genre filter'),
  query('search').optional().isString().withMessage('Search must be a string').isLength({ max: 100 }).withMessage('Search must be 100 characters or less'),
  query('upcoming').optional().isBoolean().withMessage('Upcoming filter must be true or false'),
  query('status').optional().isIn(['upcoming', 'past', 'all']).withMessage('Status must be upcoming, past, or all'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array().map((err) => err.msg)
      });
    }
    next();
  }
];

const validateEventInterestedListQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be an integer greater than or equal to 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().withMessage('Search must be a string').isLength({ max: 100 }).withMessage('Search must be 100 characters or less'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array().map((err) => err.msg)
      });
    }
    next();
  }
];

const whatsappBodyRules = body('whatsapp_number')
  .trim()
  .notEmpty().withMessage('WhatsApp number is required')
  .customSanitizer(normalizeWhatsappNumber)
  .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)');

const whatsappQueryRules = query('whatsapp_number')
  .trim()
  .notEmpty().withMessage('whatsapp_number query parameter is required')
  .customSanitizer(normalizeWhatsappNumber)
  .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)');

const validateEventLike = [
  whatsappBodyRules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventLikeCheck = [
  whatsappQueryRules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventLikesListQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be an integer greater than or equal to 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array().map((err) => err.msg)
      });
    }
    next();
  }
];

const validateCreateEventComment = [
  whatsappBodyRules,
  body('body')
    .trim()
    .notEmpty().withMessage('Comment body is required')
    .isLength({ max: MAX_COMMENT_LENGTH })
    .withMessage(`Comment must be ${MAX_COMMENT_LENGTH} characters or less`),
  body('parentId')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      if (!Number.isInteger(Number(value)) || Number(value) < 1) {
        throw new Error('parentId must be a positive integer');
      }
      return true;
    }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    if (req.body.parentId === '' || req.body.parentId === undefined) {
      req.body.parentId = null;
    } else if (req.body.parentId !== null) {
      req.body.parentId = Number(req.body.parentId);
    }
    next();
  }
];

const validateUpdateEventComment = [
  whatsappBodyRules,
  param('commentId')
    .isInt({ min: 1 }).withMessage('Comment ID must be a positive integer'),
  body('body')
    .trim()
    .notEmpty().withMessage('Comment body is required')
    .isLength({ max: MAX_COMMENT_LENGTH })
    .withMessage(`Comment must be ${MAX_COMMENT_LENGTH} characters or less`),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateDeleteEventComment = [
  param('commentId')
    .isInt({ min: 1 }).withMessage('Comment ID must be a positive integer'),
  body('whatsapp_number')
    .optional()
    .trim()
    .customSanitizer(normalizeWhatsappNumber)
    .matches(/^\+?[0-9]{10,15}$/).withMessage('Please provide a valid WhatsApp number (10-15 digits, optional + prefix)'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors);
    }
    next();
  }
];

const validateEventCommentsListQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be an integer greater than or equal to 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort').optional().isIn(['newest', 'oldest']).withMessage('Sort must be newest or oldest'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array().map((err) => err.msg)
      });
    }
    next();
  }
];

module.exports = {
  validateCreateEvent,
  validateCreateArchiveEvent,
  validateUpdateEvent,
  validateUpdateArchiveEvent,
  validateEventIdParam,
  validateEventSlugOrIdParam,
  validateEventInterest,
  validateEventListQuery,
  validateEventInterestedListQuery,
  validateEventLike,
  validateEventLikeCheck,
  validateEventLikesListQuery,
  validateCreateEventComment,
  validateUpdateEventComment,
  validateDeleteEventComment,
  validateEventCommentsListQuery
};
