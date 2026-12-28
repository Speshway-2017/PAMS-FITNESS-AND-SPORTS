const express = require('express');
const router = express.Router();
const {
  getSlotAvailability,
  reserveBooking,
  verifyBookingPayment,
  cancelBooking,
  getAllSportsBookingsAdmin,
} = require('../controllers/bookingController');
const {
  getWorkflowSlotsStatus,
  createWorkflowBooking,
  getMyWorkflowBookings,
  getAllWorkflowBookings,
  getWorkflowBookingById,
  approveBooking,
  rejectBooking,
  assignTrainerToBooking,
  acceptAssignedBooking,
  rescheduleBooking,
  cancelWorkflowBooking,
  startTrainingSession,
  completeTrainingSession,
} = require('../controllers/workflowBookingController');
const { protect, authorize, optionalAuth } = require('../middlewares/authMiddleware');

// Public / Customer Slot Availability
router.get('/availability', getSlotAvailability);
router.get('/slots-status', optionalAuth, getWorkflowSlotsStatus);

// Reserve & Razorpay Payment Verification (existing court/class flow preserved)
router.post('/reserve', optionalAuth, reserveBooking);
router.post('/verify-payment', optionalAuth, verifyBookingPayment);

// Role-Based Booking Collections (must appear before /:id)
router.get('/my-bookings', protect, getMyWorkflowBookings);
router.get('/all', protect, authorize('superadmin', 'admin', 'receptionist'), getAllWorkflowBookings);
router.get('/admin', protect, authorize('superadmin', 'admin', 'receptionist'), getAllSportsBookingsAdmin);

// Create Slot Booking Request (User submits -> Pending Admin Approval)
router.post('/', protect, createWorkflowBooking);

// Booking Workflow Lifecycle Transitions
router.get('/:id', protect, getWorkflowBookingById);
router.put('/:id/approve', protect, authorize('superadmin', 'admin', 'receptionist'), approveBooking);
router.put('/:id/reject', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'coach'), rejectBooking);
router.put('/:id/assign-trainer', protect, authorize('superadmin', 'admin', 'receptionist'), assignTrainerToBooking);
router.put('/:id/accept', protect, authorize('superadmin', 'trainer', 'coach'), acceptAssignedBooking);
router.put('/:id/reschedule', protect, rescheduleBooking);
router.put('/:id/cancel', protect, cancelWorkflowBooking);
router.put('/:id/start', protect, authorize('superadmin', 'admin', 'trainer', 'coach'), startTrainingSession);
router.put('/:id/complete', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'coach'), completeTrainingSession);

// Legacy PATCH Cancel alias
router.patch('/:id/cancel', protect, cancelBooking);

module.exports = router;

