const express = require('express');
const router = express.Router();
const authController = require('./authController');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { authLimiter } = require('../../middlewares/rateLimiter');

router.get('/me', authenticateToken, authController.getMe);
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/change-password', authenticateToken, authLimiter, authController.changePassword);
router.post('/logout', authController.logout);

module.exports = router;
