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

// Super Admin & Admin access
router.get('/stats', protect, authorize('superadmin', 'admin'), getDashboardStats);
router.get('/bookings', protect, authorize('superadmin', 'admin'), getAllBookings);
router.post('/bookings', protect, authorize('superadmin', 'admin'), createBooking);
router.put('/bookings/:id/status', protect, authorize('superadmin', 'admin'), updateBookingStatus);
router.delete('/bookings/:id', protect, authorize('superadmin', 'admin'), deleteBooking);
router.get('/trainers', protect, authorize('superadmin', 'admin'), getAllTrainers);
router.get('/plans', protect, authorize('superadmin', 'admin'), getAllPlans);
router.get('/landing-content', getLandingContent);
router.post('/upload-image', protect, authorize('superadmin', 'admin'), uploadImage);

// Super Admin Only Exclusive Access
router.get('/users', protect, requireSuperAdmin, getAllUsers);
router.post('/users', protect, requireSuperAdmin, createUserByAdmin);
router.post('/users/:id/resend-credentials', protect, requireSuperAdmin, resendAdminCredentials);
router.put('/users/:id', protect, requireSuperAdmin, updateUser);
router.delete('/users/:id', protect, requireSuperAdmin, deleteUser);

router.post('/trainers', protect, requireSuperAdmin, createTrainer);
router.put('/trainers/:id', protect, requireSuperAdmin, updateTrainer);
router.delete('/trainers/:id', protect, requireSuperAdmin, deleteTrainer);

router.get('/logs', protect, requireSuperAdmin, getActivityLogs);
router.put('/landing-content', protect, requireSuperAdmin, updateLandingContent);

module.exports = router;
