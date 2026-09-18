const express = require('express');
const router = express.Router();

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'PAMS Fitness & Sports API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
