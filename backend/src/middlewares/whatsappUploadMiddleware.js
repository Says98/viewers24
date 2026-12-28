const path = require('path');
const multer = require('multer');
const { isValidWebpBuffer } = require('../utils/imageValidation');
const { MAX_THUMBNAIL_SIZE_BYTES } = require('../constants/events');

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // 10MB for images
  fileFilter: (req, file, callback) => {
    const allowedMimes = ['image/webp', 'image/jpeg', 'image/jpg', 'image/png'];
    const allowedExts = ['.webp', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (!allowedMimes.includes(file.mimetype) || !allowedExts.includes(ext)) {
      callback(new Error('Only WebP, JPG, JPEG, and PNG images are allowed.'));
      return;
    }
    callback(null, true);
  }
}).single('image');

const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || path.extname(file.originalname).toLowerCase() !== '.pdf') {
      callback(new Error('Only PDF documents are allowed.'));
      return;
    }
    callback(null, true);
  }
}).single('document');

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (path.extname(file.originalname).toLowerCase() !== '.csv') {
      callback(new Error('Only CSV contact files are allowed.'));
      return;
    }
    callback(null, true);
  }
}).single('contacts');

const handleUpload = (upload, validate, missingMessage) => (req, res, next) => {
  upload(req, res, (error) => {
    if (error) {
      const message = error instanceof multer.MulterError
        ? `Upload error: ${error.message}`
        : error.message || 'File upload failed.';
      return res.status(400).json({ success: false, message });
    }

    if (!req.file || !validate(req.file)) {
      return res.status(400).json({ success: false, message: missingMessage });
    }

    next();
  });
};

const handleWhatsappImageUpload = handleUpload(
  imageUpload,
  (file) => {
    // Accept WebP, JPEG, JPG, PNG
    const allowedMimes = ['image/webp', 'image/jpeg', 'image/jpg', 'image/png'];
    return allowedMimes.includes(file.mimetype) && file.buffer.length > 0;
  },
  'A valid image (WebP, JPG, JPEG, or PNG) is required.'
);

const handleWhatsappDocumentUpload = handleUpload(
  documentUpload,
  (file) => file.buffer.subarray(0, 5).toString('ascii') === '%PDF-',
  'A valid PDF document is required.'
);

const handleWhatsappCsvUpload = handleUpload(
  csvUpload,
  (file) => file.buffer.length > 0,
  'A non-empty CSV file is required.'
);

module.exports = {
  handleWhatsappImageUpload,
  handleWhatsappDocumentUpload,
  handleWhatsappCsvUpload
};
