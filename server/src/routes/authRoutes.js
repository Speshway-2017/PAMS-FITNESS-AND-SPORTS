const express = require('express');
const router = express.Router();
const { login, signup, getMe, changePassword, logout } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');

router.post('/login', authLimiter, login);
router.post('/signup', authLimiter, signup);
router.post('/register', authLimiter, signup);
router.get('/me', protect, getMe);
router.post('/change-password', protect, authLimiter, changePassword);
router.post('/logout', logout);

module.exports = router;
