const express = require('express');
const router = express.Router();
const enquiryController = require('./enquiryController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { leadLimiter } = require('../../middlewares/rateLimiter');
const { ROLES } = require('../../constants/roles');

// Public lead capture (strictly rate-limited against bot spam)
router.post('/', leadLimiter, enquiryController.createEnquiry);

// Trainer connect messages for logged-in sports trainer
router.get('/trainer', authenticateToken, authorizeRoles(ROLES.TRAINER, ROLES.ADMIN, ROLES.SUPER_ADMIN), enquiryController.getTrainerConnectMessages);

// Staff access for managing customer leads
router.get('/', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), enquiryController.getAllEnquiries);
router.put('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TRAINER), enquiryController.updateEnquiry);
router.delete('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN), enquiryController.deleteEnquiry);

module.exports = router;
