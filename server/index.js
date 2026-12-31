const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./src/config/db');
const { connectCloudinary } = require('./src/config/cloudinary');
const { notFound, errorHandler } = require('./src/middlewares/errorHandler');
const { generalApiLimiter } = require('./src/middlewares/rateLimiter');
const { sanitizeRequest } = require('./src/middlewares/securityMiddleware');
const apiRoutes = require('./src/routes');
const { initSocket } = require('./src/socket');

const { gymRoutes } = require('./src/modules/fitness/gym');
const feedbackRoutes = require('./src/modules/feedbacks/feedbackRoutes');
const uploadRoutes = require('./src/modules/upload/uploadRoutes');

const seedSuperAdmin = require('./src/utils/seedSuperAdmin');
const { autoSeedAdmin } = require('./src/utils/seeder');

const app = express();
const PORT = process.env.PORT || 5000;

// Security: Disable Express server signature
app.disable('x-powered-by');

// Security: Comprehensive HTTP Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    frameguard: { action: 'deny' },
    noSniff: true,
    hsts: process.env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
    contentSecurityPolicy: false, // Handled per-deployment or API-mode
  })
);
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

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

// Security: Strict Whitelisted CORS Configuration
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser agents (cURL, mobile apps, Postman) with no Origin header
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS error: Origin ${origin} not permitted.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Request size limits (mitigate DoS memory exhaustion)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Security: Global NoSQL injection, prototype pollution & NUL-byte sanitization
app.use(sanitizeRequest);

// Request tracing logger
app.use((req, res, next) => {
  const start = Date.now();
  const ident = req.body?.email || req.body?.emailOrPhone || req.body?.phone || '';
  res.on('finish', () => {
    console.log(`[REQ] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms) ${ident ? `[Identifier: ${ident}]` : ''}`);
  });
  next();
});

// Apply rate limiting to all /api routes
app.use('/api', generalApiLimiter);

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

// Create HTTP Server & Initialize Socket.IO
const server = http.createServer(app);
const io = initSocket(server, allowedOrigins);

// Start Server
server.listen(PORT, () => {
  console.log(`Server and Socket.IO running on port ${PORT}`);
});

module.exports = server;
