const express = require('express');
const router = express.Router();
const {
  createEvent,
  updateEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getEventMeta,
  markEventInterest,
  checkEventInterest,
  getEventInterestedUsers
} = require('../controllers/eventController');
const {
  likeEvent,
  unlikeEvent,
  checkEventLike,
  getEventLikes,
  createEventComment,
  getEventComments,
  updateEventComment,
  deleteEventComment
} = require('../controllers/eventEngagementController');
const { verifyAdminToken } = require('../middlewares/authMiddleware');
const {
  handleEventUpload,
  handleOptionalEventUpload
} = require('../middlewares/uploadMiddleware');
const {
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
} = require('../middlewares/eventValidationMiddleware');

router.get('/meta', getEventMeta);
router.get('/admin/list', verifyAdminToken, validateEventListQuery, getEvents);
router.get('/', validateEventListQuery, getEvents);

router.post(
  '/archives',
  verifyAdminToken,
  handleEventUpload,
  validateCreateArchiveEvent,
  createEvent
);

router.put(
  '/archives/:id',
  verifyAdminToken,
  handleOptionalEventUpload,
  validateUpdateArchiveEvent,
  updateEvent
);

router.get('/:id/interested/check', validateEventIdParam, checkEventInterest);
router.get('/:id/interested', verifyAdminToken, validateEventIdParam, validateEventInterestedListQuery, getEventInterestedUsers);
router.post('/:id/interested', validateEventIdParam, validateEventInterest, markEventInterest);

router.get('/:id/likes/check', validateEventIdParam, validateEventLikeCheck, checkEventLike);
router.get('/:id/likes', validateEventIdParam, validateEventLikesListQuery, getEventLikes);
router.post('/:id/likes', validateEventIdParam, validateEventLike, likeEvent);
router.delete('/:id/likes', validateEventIdParam, validateEventLike, unlikeEvent);

router.get('/:id/comments', validateEventIdParam, validateEventCommentsListQuery, getEventComments);
router.post('/:id/comments', validateEventIdParam, validateCreateEventComment, createEventComment);
router.put('/:id/comments/:commentId', validateEventIdParam, validateUpdateEventComment, updateEventComment);
router.delete(
  '/:id/comments/:commentId/moderate',
  verifyAdminToken,
  validateEventIdParam,
  validateDeleteEventComment,
  (req, res, next) => {
    req.adminModeration = true;
    return deleteEventComment(req, res, next);
  }
);
router.delete(
  '/:id/comments/:commentId',
  validateEventIdParam,
  validateDeleteEventComment,
  deleteEventComment
);

router.get('/:id', validateEventSlugOrIdParam, getEventById);

router.post(
  '/',
  verifyAdminToken,
  handleEventUpload,
  validateCreateEvent,
  createEvent
);

router.put(
  '/:id',
  verifyAdminToken,
  handleOptionalEventUpload,
  validateUpdateEvent,
  updateEvent
);

router.delete('/:id', verifyAdminToken, validateEventIdParam, deleteEvent);

module.exports = router;
