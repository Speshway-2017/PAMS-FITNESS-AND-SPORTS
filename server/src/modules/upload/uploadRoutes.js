const express = require('express');
const router = express.Router();
const uploadController = require('./uploadController');
const { authenticateToken } = require('../../middleware/authMiddleware');

// Authenticated image uploads with strict MIME and size validation
router.post('/api/upload', authenticateToken, uploadController.handleUpload);
router.post('/upload', authenticateToken, uploadController.handleUpload);

module.exports = router;
