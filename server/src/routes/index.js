const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');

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

module.exports = router;
