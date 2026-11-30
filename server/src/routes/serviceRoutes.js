const express = require('express');
const router = express.Router();
const {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize, requireSuperAdmin } = require('../middlewares/authMiddleware');

// Public route to fetch services
router.get('/', getAllServices);
router.get('/:id', getServiceById);

// Admin & Super Admin Protected Routes
router.post('/', protect, authorize('superadmin', 'admin'), createService);
router.put('/:id', protect, authorize('superadmin', 'admin'), updateService);
router.delete('/:id', protect, authorize('superadmin', 'admin'), deleteService);

module.exports = router;
