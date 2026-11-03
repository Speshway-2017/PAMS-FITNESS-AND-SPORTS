const express = require('express');
const router = express.Router();
const enquiryController = require('./enquiryController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../constants/roles');

// Public lead capture (with rate limiting / validation)
router.post('/', enquiryController.createEnquiry);

// Staff access for managing customer leads
router.get('/', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), enquiryController.getAllEnquiries);
router.put('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), enquiryController.updateEnquiry);
router.delete('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN), enquiryController.deleteEnquiry);

module.exports = router;
