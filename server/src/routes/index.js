const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const serviceRoutes = require('./serviceRoutes');
const courtRoutes = require('./courtRoutes');
const bookingRoutes = require('./bookingRoutes');
const messageRoutes = require('./messageRoutes');
const notificationRoutes = require('./notificationRoutes');
const trainerWorkflowRoutes = require('./trainerWorkflowRoutes');

// Gym & Sports Feature Modules
const { gymRoutes } = require('../modules/fitness/gym');
const userRoutes = require('../modules/users/userRoutes');
const paymentRoutes = require('../modules/payments/paymentRoutes');
const enquiryRoutes = require('../modules/enquiries/enquiryRoutes');
const ticketRoutes = require('../modules/tickets/ticketRoutes');
const feedbackRoutes = require('../modules/feedbacks/feedbackRoutes');
const uploadRoutes = require('../modules/upload/uploadRoutes');
const cmsRoutes = require('../modules/cms/cmsRoutes');

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'PAMS Fitness & Sports API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// Mounted API sub-routers
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/services', serviceRoutes);
router.use('/courts', courtRoutes);
router.use('/bookings', bookingRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/trainers', trainerWorkflowRoutes);

// Mounted Gym & Platform Feature Sub-routers
router.use('/cms', cmsRoutes);
router.use('/users', userRoutes);
router.use('/payments', paymentRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/tickets', ticketRoutes);
router.use('/feedbacks', feedbackRoutes);
router.use('/', uploadRoutes);
router.use('/', gymRoutes); // Attendance, trainers, shifts, memberships

module.exports = router;
