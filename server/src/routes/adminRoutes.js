const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  createUserByAdmin,
  updateUser,
  deleteUser,
  getAllBookings,
  updateBookingStatus,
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

// Super Admin, Admin & Staff access
router.get('/stats', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'staff'), getDashboardStats);
router.get('/bookings', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'staff'), getAllBookings);
router.put('/bookings/:id/status', protect, authorize('superadmin', 'admin', 'receptionist'), updateBookingStatus);
router.get('/trainers', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'staff'), getAllTrainers);
router.get('/plans', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'staff'), getAllPlans);
router.get('/landing-content', getLandingContent);
router.post('/upload-image', protect, authorize('superadmin', 'admin'), uploadImage);

// User & Staff Management (Super Admin, Admin & Receptionist access)
router.get('/users', protect, authorize('superadmin', 'admin', 'receptionist', 'trainer', 'staff'), getAllUsers);
router.post('/users', protect, authorize('superadmin', 'admin', 'receptionist'), createUserByAdmin);
router.put('/users/:id', protect, authorize('superadmin', 'admin', 'receptionist'), updateUser);
router.delete('/users/:id', protect, authorize('superadmin', 'admin'), deleteUser);

router.post('/trainers', protect, requireSuperAdmin, createTrainer);
router.put('/trainers/:id', protect, requireSuperAdmin, updateTrainer);
router.delete('/trainers/:id', protect, requireSuperAdmin, deleteTrainer);

router.get('/logs', protect, requireSuperAdmin, getActivityLogs);
router.put('/landing-content', protect, requireSuperAdmin, updateLandingContent);

module.exports = router;
