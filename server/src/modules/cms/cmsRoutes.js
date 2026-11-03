const express = require('express');
const router = express.Router();
const cmsController = require('./cmsController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../constants/roles');

// Public read access to display landing page content
router.get('/', cmsController.getCMS);

// Super Admin & Admin exclusive access for updating CMS content
router.put('/', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN), cmsController.updateCMS);
router.put('/:section', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN), cmsController.updateCMSSection);
router.post('/reset', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN), cmsController.resetCMS);

module.exports = router;
