const express = require('express');
const router = express.Router();
const feedbackController = require('./feedbackController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../constants/roles');

router.post('/', authenticateToken, feedbackController.createFeedback);
router.get('/', authenticateToken, feedbackController.getAllFeedbacks);
router.get('/trainer/:trainerId', authenticateToken, feedbackController.getTrainerFeedbacks);
router.put(
  '/:id/reply',
  authenticateToken,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TRAINER),
  feedbackController.replyFeedback
);

module.exports = router;
