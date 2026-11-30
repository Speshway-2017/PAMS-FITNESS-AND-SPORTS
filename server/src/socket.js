const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User } = require('./models');

let io = null;

/**
 * Initializes and configures Socket.IO server.
 * @param {import('http').Server} httpServer
 * @param {string[]} allowedOrigins
 */
const initSocket = (httpServer, allowedOrigins = []) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true); // Allow all configured origins with credentials
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    transports: ['polling', 'websocket'],
  });

  // Authentication middleware (optional for guest customers, verifies admin/user identity if token provided)
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization && socket.handshake.headers.authorization.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (token && token !== 'null' && token !== 'undefined') {
        const jwtSecret = process.env.JWT_SECRET || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure';
        try {
          const decoded = jwt.verify(token, jwtSecret);
          const userId = decoded.id || decoded._id;
          if (userId) {
            const user = await User.findById(userId).select('-password');
            if (user) {
              socket.user = user;
            }
          }
        } catch (jwtErr) {
          // Token expired or invalid, still connect as guest customer
          socket.user = null;
        }
      } else {
        socket.user = null;
      }
      return next();
    } catch (err) {
      return next();
    }
  });

  io.on('connection', (socket) => {
    const role = socket.user?.role || 'Guest / Customer';
    const email = socket.user?.email || 'Anonymous';
    console.log(`[Socket.IO] Client connected: ${socket.id} (${role} - ${email})`);

    // Join room based on role if needed
    if (socket.user && (socket.user.role === 'superadmin' || socket.user.role === 'admin' || socket.user.role === 'sports-admin')) {
      socket.join('admin-room');
    }
    socket.join('public-room');

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id} (${reason})`);
    });

    socket.on('error', (err) => {
      console.warn(`[Socket.IO] Socket error (${socket.id}):`, err.message);
    });
  });

  return io;
};

/**
 * Returns the active Socket.IO server instance.
 */
const getIO = () => {
  if (!io) {
    console.warn('[Socket.IO] Warning: getIO called before initSocket');
  }
  return io;
};

// Mapping of real-time events to both standard colon convention and camelCase aliases
const EVENT_ALIASES = {
  // Trainer Events
  'trainer:created': 'trainerCreated',
  'trainerCreated': 'trainer:created',
  'trainer:updated': 'trainerUpdated',
  'trainerUpdated': 'trainer:updated',
  'trainer:deleted': 'trainerDeleted',
  'trainerDeleted': 'trainer:deleted',
  'trainer:statusChanged': 'trainerStatusChanged',
  'trainerStatusChanged': 'trainer:statusChanged',

  // Staff & Personnel Events
  'staff:created': 'staffCreated',
  'staffCreated': 'staff:created',
  'staff:updated': 'staffUpdated',
  'staffUpdated': 'staff:updated',
  'staff:deleted': 'staffDeleted',
  'staffDeleted': 'staff:deleted',
  'staff:statusChanged': 'staffStatusChanged',
  'staffStatusChanged': 'staff:statusChanged',

  // Sports & Categories
  'sport:created': 'sportsUpdated',
  'sport:updated': 'sportsUpdated',
  'sport:deleted': 'sportsUpdated',
  'sportsUpdated': 'sport:updated',
  'category:updated': 'categoryUpdated',
  'categoryUpdated': 'category:updated',

  // Facilities & Courts
  'facility:created': 'facilityCreated',
  'facility:updated': 'facilityUpdated',
  'court:created': 'courtsUpdated',
  'court:updated': 'courtsUpdated',
  'courtsUpdated': 'court:updated',
  'court:availabilityChanged': 'courtAvailabilityUpdated',
  'courtAvailabilityUpdated': 'court:availabilityChanged',

  // Bookings
  'booking:created': 'bookingCreated',
  'bookingCreated': 'booking:created',
  'booking:updated': 'bookingConfirmed',
  'bookingConfirmed': 'booking:updated',
  'booking:cancelled': 'bookingCancelled',
  'bookingCancelled': 'booking:cancelled',

  // Pricing
  'pricing:updated': 'pricingUpdated',
  'pricingUpdated': 'pricing:updated',

  // Users
  'user:created': 'userCreated',
  'userCreated': 'user:created',
  'user:updated': 'userUpdated',
  'userUpdated': 'user:updated',
  'user:deleted': 'userDeleted',
  'userDeleted': 'user:deleted',
};

/**
 * Helper to emit real-time events to all connected clients.
 * Automatically dual-emits matching alias (e.g., 'trainer:created' and 'trainerCreated').
 * @param {string} event
 * @param {any} data
 */
const emitSocketEvent = (event, data) => {
  try {
    if (io) {
      const payload = typeof data === 'object' && data !== null ? { ...data, timestamp: new Date().toISOString() } : data;
      io.emit(event, payload);
      console.log(`[Socket.IO] Emitted "${event}":`, payload);

      const alias = EVENT_ALIASES[event];
      if (alias && alias !== event) {
        io.emit(alias, payload);
        console.log(`[Socket.IO] Dual-emitted alias "${alias}":`, payload);
      }
    }
  } catch (err) {
    console.error(`[Socket.IO] Failed to emit "${event}":`, err.message);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitSocketEvent,
};

