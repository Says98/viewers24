const EventModel = require('../models/eventModel');
const EventInterestModel = require('../models/eventInterestModel');
const EventLikeModel = require('../models/eventLikeModel');
const SubmissionModel = require('../models/submissionModel');
const { EVENT_GENRES, EVENT_CITIES } = require('../constants/events');
const { getDayOfWeek, parseBoolean, normalizeEventDate, normalizeTime, slugify } = require('../utils/eventHelpers');
const {
  uploadEventThumbnail,
  uploadArtistImage,
  deleteManyImages,
  rollbackUploads
} = require('../services/cloudinaryService');

const buildEventPayload = (body, thumbnail, { isArchive = false } = {}) => {
  const eventDate = normalizeEventDate(body.eventDate);
  const slug = body.slug ? slugify(body.slug) : null;

  return {
    title: body.title.trim(),
    slug,
    thumbnail_image: thumbnail.url,
    thumbnail_public_id: thumbnail.publicId,
    event_date: eventDate,
    day_of_event: getDayOfWeek(eventDate),
    description: body.description.trim(),
    is_free_entry: isArchive ? true : body.isFreeEntry,
    original_ticket_price: isArchive || body.isFreeEntry
      ? null
      : Number(body.originalTicketPrice),
    discounted_ticket_price: isArchive || body.isFreeEntry || body.discountedTicketPrice === '' || body.discountedTicketPrice === null || body.discountedTicketPrice === undefined
      ? null
      : Number(body.discountedTicketPrice),
    genre: body.genre,
    genre_other: body.genre === 'other' ? body.genreOther.trim() : null,
    location: body.location.trim(),
    city: body.city,
    start_time: isArchive ? null : normalizeTime(body.startTime),
    end_time: isArchive ? null : normalizeTime(body.endTime),
    is_published: body.isPublished !== undefined ? body.isPublished : true
  };
};

const buildArtistsPayload = (artists, uploads) => artists.map((artist, index) => ({
  name: artist.name,
  image_path: uploads[index].url,
  image_public_id: uploads[index].publicId
}));

const uploadEventImages = async (thumbnailFile, artistFiles = []) => {
  const uploadedAssets = [];

  try {
    const thumbnail = await uploadEventThumbnail(thumbnailFile.buffer);
    uploadedAssets.push(thumbnail);

    const artistUploads = [];
    for (const file of artistFiles) {
      const upload = await uploadArtistImage(file.buffer);
      artistUploads.push(upload);
      uploadedAssets.push(upload);
    }

    return { thumbnail, artistUploads, uploadedAssets };
  } catch (error) {
    await rollbackUploads(uploadedAssets);
    throw error;
  }
};

const createEvent = async (req, res, next) => {
  let uploadedAssets = [];

  try {
    const body = req.parsedEventBody;
    const uploadResult = await uploadEventImages(
      req.files.thumbnailImage[0],
      req.files.artistImages
    );
    uploadedAssets = uploadResult.uploadedAssets;

    const eventData = buildEventPayload(body, uploadResult.thumbnail, {
      isArchive: Boolean(req.isArchiveEvent)
    });
    const artistsData = buildArtistsPayload(body.artists, uploadResult.artistUploads);
    const event = await EventModel.create(eventData, artistsData);

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    await rollbackUploads(uploadedAssets);
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  const uploadedAssets = [];

  try {
    const { id } = req.params;
    const existingEvent = await EventModel.findById(id, { includeUnpublished: true });
    const existingAssets = await EventModel.getCloudinaryAssetsByEventId(id);

    if (!existingEvent || !existingAssets) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const body = req.parsedEventBody;
    let thumbnail = {
      url: existingEvent.thumbnailImage,
      publicId: existingAssets.thumbnailPublicId
    };

    if (req.files?.thumbnailImage?.[0]) {
      const upload = await uploadEventThumbnail(req.files.thumbnailImage[0].buffer);
      uploadedAssets.push(upload);
      thumbnail = upload;
    }

    const eventData = buildEventPayload(body, thumbnail, {
      isArchive: Boolean(req.isArchiveEvent)
    });

    let artistsData = null;
    let artistUploads = [];
    const shouldReplaceArtists = parseBoolean(req.body.replaceArtists);

    if (shouldReplaceArtists) {
      const artistImages = req.files?.artistImages || [];

      if (!artistImages.length) {
        await rollbackUploads(uploadedAssets);
        return res.status(400).json({
          success: false,
          message: 'Artist images are required when replacing artists'
        });
      }

      for (const file of artistImages) {
        const upload = await uploadArtistImage(file.buffer);
        artistUploads.push(upload);
        uploadedAssets.push(upload);
      }

      artistsData = buildArtistsPayload(body.artists, artistUploads);
    }

    const updatedEvent = await EventModel.update(id, eventData, artistsData);
    const assetsToDelete = [];

    if (req.files?.thumbnailImage?.[0] && existingAssets.thumbnailPublicId) {
      assetsToDelete.push(existingAssets.thumbnailPublicId);
    }

    if (artistsData) {
      assetsToDelete.push(...existingAssets.artistPublicIds);
    }

    await deleteManyImages(assetsToDelete);

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: updatedEvent
    });
  } catch (error) {
    await rollbackUploads(uploadedAssets);
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleteResult = await EventModel.deleteById(id);

    if (!deleteResult) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    await deleteManyImages(deleteResult.cloudinaryPublicIds);

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const includeUnpublished = Boolean(req.admin);
    const event = await EventModel.findBySlugOrId(id, { includeUnpublished });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    const payload = { ...event };
    const whatsappNumber = req.query.whatsapp_number;

    if (whatsappNumber) {
      const submission = await SubmissionModel.findByWhatsappNumber(whatsappNumber);
      payload.likedByMe = submission
        ? await EventLikeModel.isLiked(event.id, submission.id)
        : false;
    }

    return res.status(200).json({
      success: true,
      data: payload
    });
  } catch (error) {
    next(error);
  }
};

const getEvents = async (req, res, next) => {
  try {
    const { page, limit, city, genre, search, upcoming, status } = req.query;
    const includeUnpublished = Boolean(req.admin);

    const result = await EventModel.findAll({
      page,
      limit,
      city,
      genre,
      search,
      status: status || undefined,
      upcoming: status ? undefined : (upcoming !== undefined ? upcoming : true),
      includeUnpublished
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

const getEventMeta = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      genres: EVENT_GENRES,
      cities: EVENT_CITIES
    }
  });
};

const markEventInterest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { whatsapp_number } = req.body;

    const event = await EventModel.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    if (event.status === 'past') {
      return res.status(400).json({
        success: false,
        message: 'Interest can only be marked for upcoming events.'
      });
    }

    const submission = await SubmissionModel.findByWhatsappNumber(whatsapp_number);
    if (!submission) {
      return res.status(403).json({
        success: false,
        registered: false,
        redirectToRegister: true,
        message: 'You need to register before showing interest in this event.'
      });
    }

    const interestResult = await EventInterestModel.addInterest(id, submission.id);

    return res.status(interestResult.alreadyInterested ? 200 : 201).json({
      success: true,
      registered: true,
      alreadyInterested: Boolean(interestResult.alreadyInterested),
      message: interestResult.alreadyInterested
        ? 'You have already marked interest in this event.'
        : 'Your interest has been recorded successfully.',
      data: {
        eventId: Number(id),
        submissionId: submission.id
      }
    });
  } catch (error) {
    next(error);
  }
};

const checkEventInterest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const whatsappNumber = req.query.whatsapp_number;

    if (!whatsappNumber) {
      return res.status(400).json({
        success: false,
        message: 'whatsapp_number query parameter is required'
      });
    }

    const event = await EventModel.findById(id);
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
        interested: false,
        redirectToRegister: true
      });
    }

    const interested = await EventInterestModel.isInterested(id, submission.id);

    return res.status(200).json({
      success: true,
      registered: true,
      interested,
      redirectToRegister: false,
      data: {
        eventId: Number(id),
        submissionId: submission.id
      }
    });
  } catch (error) {
    next(error);
  }
};

const getEventInterestedUsers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page, limit, search } = req.query;
    const event = await EventModel.findById(id, { includeUnpublished: true });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: `Event with ID ${id} not found.`
      });
    }

    const result = await EventModel.getInterestedUsers(id, { page, limit, search });

    return res.status(200).json({
      success: true,
      event: {
        id: event.id,
        title: event.title,
        eventDate: event.eventDate,
        interestedCount: event.interestedCount
      },
      data: result.rows,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  updateEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getEventMeta,
  markEventInterest,
  checkEventInterest,
  getEventInterestedUsers
};
