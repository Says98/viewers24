const path = require('path');
const multer = require('multer');
const { isValidWebpBuffer } = require('../utils/imageValidation');
const {
  MAX_THUMBNAIL_SIZE_BYTES,
  MAX_ARTIST_IMAGE_SIZE_BYTES,
  MAX_ARTISTS_PER_EVENT
} = require('../constants/events');

const memoryStorage = multer.memoryStorage();

const webpFileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (file.mimetype !== 'image/webp' || extension !== '.webp') {
    return cb(new Error('Only WebP images are allowed'));
  }
  cb(null, true);
};

const createMulterUpload = () => multer({
  storage: memoryStorage,
  limits: {
    fileSize: Math.max(MAX_THUMBNAIL_SIZE_BYTES, MAX_ARTIST_IMAGE_SIZE_BYTES),
    files: 1 + MAX_ARTISTS_PER_EVENT
  },
  fileFilter: webpFileFilter
}).fields([
  { name: 'thumbnailImage', maxCount: 1 },
  { name: 'artistImages', maxCount: MAX_ARTISTS_PER_EVENT }
]);

const validateWebpFiles = (files, { requireThumbnail = false } = {}) => {
  const thumbnail = files?.thumbnailImage?.[0];
  const artistImages = files?.artistImages || [];

  if (requireThumbnail && !thumbnail) {
    throw new Error('Event thumbnail image is required');
  }

  if (thumbnail && !isValidWebpBuffer(thumbnail.buffer)) {
    throw new Error('Thumbnail must be a valid WebP image');
  }

  artistImages.forEach((file, index) => {
    if (!isValidWebpBuffer(file.buffer)) {
      throw new Error(`Artist image at index ${index} must be a valid WebP image`);
    }
  });

  return { thumbnail, artistImages };
};

const handleEventUpload = (req, res, next) => {
  createMulterUpload()(req, res, (error) => {
    if (error) {
      const message = error instanceof multer.MulterError
        ? `Upload error: ${error.message}`
        : error.message || 'File upload failed';

      return res.status(400).json({
        success: false,
        message
      });
    }

    try {
      validateWebpFiles(req.files, { requireThumbnail: true });
      next();
    } catch (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError.message
      });
    }
  });
};

const handleOptionalEventUpload = (req, res, next) => {
  createMulterUpload()(req, res, (error) => {
    if (error) {
      const message = error instanceof multer.MulterError
        ? `Upload error: ${error.message}`
        : error.message || 'File upload failed';

      return res.status(400).json({
        success: false,
        message
      });
    }

    try {
      validateWebpFiles(req.files, { requireThumbnail: false });
      next();
    } catch (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError.message
      });
    }
  });
};

module.exports = {
  handleEventUpload,
  handleOptionalEventUpload
};
