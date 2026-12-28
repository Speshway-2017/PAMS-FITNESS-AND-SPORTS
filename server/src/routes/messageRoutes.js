const express = require('express');
const router = express.Router();
const {
  getMyConversations,
  getMessagesByBooking,
  sendMessage,
  markMessageAsRead,
} = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/conversations', protect, getMyConversations);
router.get('/:bookingId', protect, getMessagesByBooking);
router.post('/', protect, sendMessage);
router.put('/:id/read', protect, markMessageAsRead);

module.exports = router;
