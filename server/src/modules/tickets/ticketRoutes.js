const express = require('express');
const router = express.Router();
const ticketController = require('./ticketController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../constants/roles');

// Authenticated users can create tickets and retrieve their own tickets
router.post('/', authenticateToken, ticketController.createTicket);
router.get('/my', authenticateToken, ticketController.getMyTickets);

// Staff access for reading, updating replies/statuses, and managing tickets
router.get('/', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), ticketController.getAllTickets);
router.put('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), ticketController.updateTicket);
router.delete('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN), ticketController.deleteTicket);

module.exports = router;
