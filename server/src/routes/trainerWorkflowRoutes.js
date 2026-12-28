const express = require('express');
const router = express.Router();
const {
  getAvailableTrainers,
  getMyTrainerBookings,
} = require('../controllers/trainerWorkflowController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/available', protect, getAvailableTrainers);
router.get('/my-bookings', protect, authorize('superadmin', 'admin', 'trainer', 'coach'), getMyTrainerBookings);

module.exports = router;
