const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { connectCloudinary } = require('./src/config/cloudinary');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');
const apiRoutes = require('./src/routes');

const { gymRoutes } = require('./src/modules/fitness/gym');
const feedbackRoutes = require('./src/modules/feedbacks/feedbackRoutes');
const uploadRoutes = require('./src/modules/upload/uploadRoutes');

const seedSuperAdmin = require('./src/utils/seedSuperAdmin');
const { autoSeedAdmin } = require('./src/utils/seeder');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database & Services
if (process.env.MONGO_URI) {
  connectDB().then(async () => {
    try {
      await seedSuperAdmin();
    } catch (e) {
      console.warn('SuperAdmin seeding notice:', e.message);
    }
    try {
      await autoSeedAdmin();
    } catch (e) {
      console.warn('Gym auto-seed notice:', e.message);
    }
  }).catch((err) => {
    console.error('DB connect seed error:', err.message);
  });
} else {
  console.warn('⚠️ MONGO_URI missing from environment. Database features will be unavailable.');
}

connectCloudinary();

// Middleware
app.use(cors({
  origin: (origin, callback) => callback(null, true), // Allow local dev origins
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Legacy non-prefixed route aliases
app.use('/feedbacks', feedbackRoutes);
app.use('/users', gymRoutes);
app.use('/', uploadRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.send('PAMS Fitness & Sports API Server is running');
});

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
