const express = require('express');
const router = express.Router();
const {
  lookupSubmission,
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  deleteSubmission,
  getSubmissionStats
} = require('../controllers/submissionController');
const {
  validateSubmission,
  validateLookup,
  validateQueryParams
} = require('../middlewares/validationMiddleware');
const { verifyAdminToken } = require('../middlewares/authMiddleware');

// ==========================================
// Public Routes - User Form Submission / Restore
// ==========================================
router.post('/lookup', validateLookup, lookupSubmission);
router.post('/', validateSubmission, createSubmission);

// ==========================================
// Protected Admin Routes (Requires JWT Token)
// ==========================================
router.get('/stats', verifyAdminToken, getSubmissionStats);
router.get('/', verifyAdminToken, validateQueryParams, getAllSubmissions);
router.get('/:id', verifyAdminToken, getSubmissionById);
router.delete('/:id', verifyAdminToken, deleteSubmission);

module.exports = router;
