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

// Change password strictly requires an authenticated session (public resets use /forgot-password + /reset-password OTP)
router.post('/change-password', protect, authLimiter, changePassword);
router.put('/change-password', protect, authLimiter, changePassword);
router.patch('/change-password', protect, authLimiter, changePassword);

router.post('/logout', logout);
router.delete('/me', protect, deleteAccount);
router.delete('/delete-account', protect, deleteAccount);

module.exports = router;
