require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { connectCloudinary } = require('./src/config/cloudinary');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');
const apiRoutes = require('./src/routes');

const seedSuperAdmin = require('./src/utils/seedSuperAdmin');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database & Services
if (process.env.MONGO_URI) {
  connectDB().then(() => {
    seedSuperAdmin();
  }).catch((err) => {
    console.error('DB connect seed error:', err.message);
  });
}
connectCloudinary();


// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// API Routes
app.use('/api', apiRoutes);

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
