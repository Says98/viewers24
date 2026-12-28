const express = require('express');
const router = express.Router();
const { adminLogin, verifySession } = require('../controllers/adminAuthController');
const { verifyAdminToken } = require('../middlewares/authMiddleware');

// Public Admin Login Route
router.post('/login', adminLogin);

// Protected Verify Session Route
router.get('/verify', verifyAdminToken, verifySession);

module.exports = router;
