const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  createUserByAdmin,
  resendAdminCredentials,
  updateUser,
  deleteUser,
  getAllBookings,
  createBooking,
  updateBookingStatus,
  deleteBooking,
  getAllTrainers,
  createTrainer,
  updateTrainer,
  deleteTrainer,
  getAllPlans,
  getActivityLogs,
  getLandingContent,
  updateLandingContent,
  uploadImage,
} = require('../controllers/adminController');
const { protect, authorize, requireSuperAdmin } = require('../middlewares/authMiddleware');

// Super Admin, Admin & Receptionist access
router.get('/stats', protect, authorize('superadmin', 'admin'), getDashboardStats);
router.get('/bookings', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'coach'), getAllBookings);
router.post('/bookings', protect, createBooking);
router.put('/bookings/:id/status', protect, authorize('superadmin', 'admin', 'receptionist'), updateBookingStatus);
router.delete('/bookings/:id', protect, authorize('superadmin', 'admin'), deleteBooking);
router.get('/trainers', protect, authorize('superadmin', 'admin', 'receptionist'), getAllTrainers);
router.get('/plans', protect, authorize('superadmin', 'admin'), getAllPlans);
router.get('/landing-content', getLandingContent);
router.post('/upload-image', protect, authorize('superadmin', 'admin'), uploadImage);

// Super Admin & Admin User Roster Management
router.get('/users', protect, authorize('superadmin', 'admin', 'receptionist'), getAllUsers);
router.post('/users', protect, authorize('superadmin', 'admin'), createUserByAdmin);
router.post('/users/:id/resend-credentials', protect, authorize('superadmin', 'admin'), resendAdminCredentials);
router.put('/users/:id', protect, authorize('superadmin', 'admin'), updateUser);
router.delete('/users/:id', protect, authorize('superadmin', 'admin'), deleteUser);

router.post('/trainers', protect, authorize('superadmin', 'admin'), createTrainer);
router.put('/trainers/:id', protect, authorize('superadmin', 'admin'), updateTrainer);
router.delete('/trainers/:id', protect, authorize('superadmin', 'admin'), deleteTrainer);

router.get('/logs', protect, requireSuperAdmin, getActivityLogs);
router.put('/landing-content', protect, requireSuperAdmin, updateLandingContent);

module.exports = router;
