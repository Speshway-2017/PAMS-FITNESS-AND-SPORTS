const express = require('express');
const router = express.Router();
const { login, signup, getMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/login', login);
router.post('/signup', signup);
router.post('/register', signup);
router.get('/me', protect, getMe);
router.post('/change-password', protect, changePassword);

module.exports = router;
