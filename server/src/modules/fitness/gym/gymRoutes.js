const express = require('express');
const router = express.Router();
const attendanceController = require('./controllers/gymAttendanceController');
const membershipController = require('./controllers/gymMembershipController');
const trainerController = require('./controllers/gymTrainerController');
const { authenticateToken, authorizeRoles } = require('../../../middleware/authMiddleware');
const { otpLimiter } = require('../../../middlewares/rateLimiter');
const { ROLES } = require('../../../constants/roles');

// -------------------------------------------------------------
// Gym Attendance & Biometric Turnstile Endpoints
// -------------------------------------------------------------
router.post('/attendance/request-otp', authenticateToken, otpLimiter, attendanceController.requestOtp);
router.get('/attendance/active-otp/:identifier', authenticateToken, attendanceController.getActiveOtp);
router.post('/attendance/verify-otp', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), attendanceController.verifyOtp);
router.post('/attendance/quick-checkin', authenticateToken, attendanceController.quickCheckIn);
router.get('/attendance', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), attendanceController.getAllAttendance);
router.get('/attendance/customer/:identifier', authenticateToken, attendanceController.getCustomerAttendance);
router.get('/attendance/my', authenticateToken, attendanceController.getMyAttendance);
router.put('/attendance/:id/checkout', authenticateToken, attendanceController.checkOut);

// -------------------------------------------------------------
// Gym Membership Plans & Renewals (Staff Only)
// -------------------------------------------------------------
router.put('/users/:id/membership', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), membershipController.updateMembership);

// -------------------------------------------------------------
// Gym Trainers, Coaching Telemetry & Shifts
// -------------------------------------------------------------
router.get('/trainers', trainerController.getAllTrainers);
router.put('/users/:id/assign-trainer', authenticateToken, authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST), trainerController.assignTrainer);
router.put(
  '/users/:id/coaching-data',
  authenticateToken,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.TRAINER),
  trainerController.updateCoachingData
);
router.post('/users/:id/chat-message', authenticateToken, trainerController.sendChatMessage);
router.put(
  '/users/:id/shift',
  authenticateToken,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST, ROLES.TRAINER),
  trainerController.updateShift
);

module.exports = router;
