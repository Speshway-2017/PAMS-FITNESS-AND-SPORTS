const express = require('express');
const router = express.Router();
const {
  login,
  signup,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  deleteAccount,
} = require('../controllers/authController');
const { protect, optionalAuth } = require('../middlewares/authMiddleware');
const { authLimiter, otpLimiter } = require('../middlewares/rateLimiter');

router.post('/login', authLimiter, login);
router.post('/signup', authLimiter, signup);
router.post('/register', authLimiter, signup);
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.get('/me', protect, getMe);

// Allow any user to change/set password via POST, PUT, or PATCH
router.post('/change-password', optionalAuth, authLimiter, changePassword);
router.put('/change-password', optionalAuth, authLimiter, changePassword);
router.patch('/change-password', optionalAuth, authLimiter, changePassword);

router.post('/logout', logout);
router.delete('/me', protect, deleteAccount);
router.delete('/delete-account', protect, deleteAccount);

module.exports = router;
