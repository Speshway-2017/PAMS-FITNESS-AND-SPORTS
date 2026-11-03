const express = require('express');
const router = express.Router();
const paymentController = require('./paymentController');
const { authenticateToken, authorizeRoles } = require('../../middleware/authMiddleware');
const { ROLES } = require('../../constants/roles');

router.get('/razorpay-key', paymentController.getRazorpayKey);
router.post('/create-order', authenticateToken, paymentController.createOrder);
router.post('/verify', authenticateToken, paymentController.verifyPayment);
router.get('/', authenticateToken, paymentController.getAllPayments);
// Only Super Admin can delete or modify payment records
router.delete('/:id', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN), paymentController.deletePayment);

module.exports = router;
