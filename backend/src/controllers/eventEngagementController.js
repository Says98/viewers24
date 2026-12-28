const EventModel = require('../models/eventModel');
const EventLikeModel = require('../models/eventLikeModel');
const EventCommentModel = require('../models/eventCommentModel');
const SubmissionModel = require('../models/submissionModel');

const registrationRequiredResponse = (res, message) => res.status(403).json({
  success: false,
  registered: false,
  redirectToRegister: true,
  message
});

const resolvePublishedEvent = async (eventId) => EventModel.findById(eventId);

const likeEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { whatsapp_number } = req.body;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (!submission) {
      return registrationRequiredResponse(
        res,
        'You need to register before liking this event.'
      );
    }

    const likeResult = await EventLikeModel.addLike(id, submission.id);
    const likeCount = await EventLikeModel.countByEventId(id);

    return res.status(likeResult.alreadyLiked ? 200 : 201).json({
      success: true,
      registered: true,
      alreadyLiked: Boolean(likeResult.alreadyLiked),
      message: likeResult.alreadyLiked
        ? 'You have already liked this event.'
        : 'Event liked successfully.',
      data: {
        eventId: Number(id),
        submissionId: submission.id,
        liked: true,
        likeCount
      }
    });
  } catch (error) {
    next(error);
  }
};

const unlikeEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { whatsapp_number } = req.body;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (!submission) {
      return registrationRequiredResponse(
        res,
        'You need to register before unliking this event.'
      );
    }

    const removed = await EventLikeModel.removeLike(id, submission.id);
    const likeCount = await EventLikeModel.countByEventId(id);

    return res.status(200).json({
      success: true,
      registered: true,
      message: removed
        ? 'Like removed successfully.'
        : 'You had not liked this event.',
      data: {
        eventId: Number(id),
        submissionId: submission.id,
        liked: false,
        likeCount
      }
    });
  } catch (error) {
    next(error);
  }
};

const checkEventLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const whatsappNumber = req.query.whatsapp_number;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsappNumber);
    if (!submission) {
      return res.status(200).json({
        success: true,
        registered: false,
        liked: false,
        redirectToRegister: true,
        data: {
          eventId: Number(id),
          likeCount: event.likeCount
        }
      });
    }

    const liked = await EventLikeModel.isLiked(id, submission.id);

    return res.status(200).json({
      success: true,
      registered: true,
      liked,
      redirectToRegister: false,
      data: {
        eventId: Number(id),
        submissionId: submission.id,
        likeCount: event.likeCount
      }
    });
  } catch (error) {
    next(error);
  }
};

const getEventLikes = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page, limit } = req.query;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const result = await EventLikeModel.findLikersByEventId(id, { page, limit });

    return res.status(200).json({
      success: true,
      event: {
        id: event.id,
        title: event.title,
        likeCount: event.likeCount
      },
      count: result.rows.length,
      pagination: result.pagination,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

const createEventComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { whatsapp_number, body, parentId } = req.body;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (!submission) {
      return registrationRequiredResponse(
        res,
        'You need to register before commenting on this event.'
      );
    }

    const comment = await EventCommentModel.create({
      eventId: id,
      submissionId: submission.id,
      body: String(body).trim(),
      parentId: parentId || null
    });

    const commentCount = await EventCommentModel.countByEventId(id);

    return res.status(201).json({
      success: true,
      registered: true,
      message: parentId ? 'Reply added successfully.' : 'Comment added successfully.',
      data: comment,
      meta: { commentCount }
    });
  } catch (error) {
    next(error);
  }
};

const getEventComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page, limit, sort } = req.query;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const result = await EventCommentModel.findByEventId(id, { page, limit, sort });

    return res.status(200).json({
      success: true,
      event: {
        id: event.id,
        title: event.title,
        commentCount: event.commentCount
      },
      count: result.rows.length,
      pagination: result.pagination,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

const updateEventComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;
    const { whatsapp_number, body } = req.body;

    const event = await resolvePublishedEvent(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (!submission) {
      return registrationRequiredResponse(
        res,
        'You need to register before editing a comment.'
      );
    }

    const existing = await EventCommentModel.findById(commentId);
    if (!existing || existing.eventId !== Number(id)) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found for this event.'
      });
    }

    const result = await EventCommentModel.updateBody(
      commentId,
      submission.id,
      String(body).trim()
    );

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found.'
      });
    }

    if (result.deleted) {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit a deleted comment.'
      });
    }

    if (result.forbidden) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully.',
      data: result.comment
    });
  } catch (error) {
    next(error);
  }
};

const deleteEventComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;
    const isAdmin = Boolean(req.adminModeration || req.admin);
    const whatsappNumber = req.body?.whatsapp_number;

    const event = await EventModel.findById(id, { includeUnpublished: isAdmin });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const existing = await EventCommentModel.findById(commentId);
    if (!existing || existing.eventId !== Number(id)) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found for this event.'
      });
    }

    let result;

    if (isAdmin) {
      result = await EventCommentModel.softDelete(commentId, { asAdmin: true });
    } else {
      if (!whatsappNumber) {
        return res.status(400).json({
          success: false,
          message: 'whatsapp_number is required to delete your comment.'
        });
      }

      const submission = await SubmissionModel.findByWhatsappNumber(whatsappNumber);
      if (!submission) {
        return registrationRequiredResponse(
          res,
          'You need to register before deleting a comment.'
        );
      }

      result = await EventCommentModel.softDelete(commentId, {
        submissionId: submission.id,
        asAdmin: false
      });
    }

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found.'
      });
    }

    if (result.forbidden) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments.'
      });
    }

    const commentCount = await EventCommentModel.countByEventId(id);

    return res.status(200).json({
      success: true,
      message: result.alreadyDeleted
        ? 'Comment was already deleted.'
        : (isAdmin ? 'Comment moderated successfully.' : 'Comment deleted successfully.'),
      data: result.comment,
      meta: { commentCount }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  likeEvent,
  unlikeEvent,
  checkEventLike,
  getEventLikes,
  createEventComment,
  getEventComments,
  updateEventComment,
  deleteEventComment
};
