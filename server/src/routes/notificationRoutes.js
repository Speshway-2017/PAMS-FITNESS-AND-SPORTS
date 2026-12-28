const express = require('express');
const router = express.Router();
const {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} = require('../controllers/notificationController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getMyNotifications);
router.put('/read-all', protect, markAllNotificationsRead);
router.put('/:id/read', protect, markNotificationRead);

module.exports = router;
