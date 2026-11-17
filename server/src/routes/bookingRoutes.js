const express = require('express');
const router = express.Router();
const {
  getSlotAvailability,
  reserveBooking,
  verifyBookingPayment,
  cancelBooking,
  getMyBookings,
  getAllSportsBookingsAdmin,
} = require('../controllers/bookingController');
const { createBooking } = require('../controllers/adminController');
const { protect, authorize, optionalAuth } = require('../middlewares/authMiddleware');

// Public / Customer Slot Availability
router.get('/availability', getSlotAvailability);

// Direct Booking creation (Admin / Receptionist)
router.post('/', protect, authorize('superadmin', 'admin', 'receptionist'), createBooking);

// Reserve Booking (locks slot & generates Razorpay order)
router.post('/reserve', optionalAuth, reserveBooking);

// Verify Razorpay Payment Signature and confirm booking
router.post('/verify-payment', optionalAuth, verifyBookingPayment);

// Cancel Booking (customer or admin)
router.patch('/:id/cancel', protect, cancelBooking);

// Customer Dashboard: My Sports Bookings
router.get('/my-bookings', protect, getMyBookings);

// Admin Dashboard: All Sports & Court Bookings
router.get('/admin', protect, authorize('superadmin', 'admin', 'receptionist'), getAllSportsBookingsAdmin);

module.exports = router;

