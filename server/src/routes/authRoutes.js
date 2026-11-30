const express = require('express');
const router = express.Router();
const { login, signup, getMe, changePassword, logout } = require('../controllers/authController');
const { protect, optionalAuth } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

router.post('/login', authLimiter, login);
router.post('/signup', authLimiter, signup);
router.post('/register', authLimiter, signup);
router.get('/me', protect, getMe);

// Allow any user to change/set password via POST, PUT, or PATCH
router.post('/change-password', optionalAuth, authLimiter, changePassword);
router.put('/change-password', optionalAuth, authLimiter, changePassword);
router.patch('/change-password', optionalAuth, authLimiter, changePassword);

router.post('/logout', logout);

module.exports = router;
