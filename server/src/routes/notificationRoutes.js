const express = require('express');
const router = express.Router();
const {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  deleteAllNotifications,
  deleteNotificationById,
} = require('../controllers/notificationController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getMyNotifications);
router.put('/read-all', protect, markAllNotificationsRead);
router.put('/:id/read', protect, markNotificationRead);
router.delete('/', protect, deleteAllNotifications);
router.delete('/:id', protect, deleteNotificationById);

module.exports = router;
