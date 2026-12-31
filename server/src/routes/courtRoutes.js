const express = require('express');
const router = express.Router();
const {
  getAllCourts,
  getCourtById,
  createCourt,
  updateCourt,
  deleteCourt,
  updateCourtAvailability,
} = require('../controllers/courtController');
const { protect, authorize, optionalAuth } = require('../middlewares/authMiddleware');

// Public endpoints to read courts and court availability
router.get('/', getAllCourts);
router.get('/:id', getCourtById);
router.patch('/:id/availability', optionalAuth, updateCourtAvailability);

// Admin-protected endpoints to create, update, and delete courts
router.post('/', protect, authorize('superadmin', 'admin'), createCourt);
router.put('/:id', protect, authorize('superadmin', 'admin'), updateCourt);
router.delete('/:id', protect, authorize('superadmin', 'admin'), deleteCourt);

module.exports = router;

