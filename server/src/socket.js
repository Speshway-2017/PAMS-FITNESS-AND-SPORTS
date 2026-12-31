const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User, Booking } = require('./models');
const { ROLES, normalizeRole } = require('./constants/roles');
const { getJwtSecret } = require('./middlewares/securityMiddleware');

let io = null;
// Map<userIdString, Set<socketId>>
const onlineUsers = new Map();

const joinUserRoomsAndPresence = (socket, user) => {
  if (!socket || !user) return;
  const uid = String(user._id);
  const normRole = normalizeRole(user.role);

  socket.user = user;
  socket.join(`user:${uid}`);
  socket.join(`role:${normRole}`);

  if (normRole === ROLES.SUPER_ADMIN || normRole === ROLES.ADMIN || normRole === ROLES.RECEPTIONIST) {
    socket.join('admin-room');
  }

  let socketsSet = onlineUsers.get(uid);
  const wasOffline = !socketsSet || socketsSet.size === 0;
  if (!socketsSet) {
    socketsSet = new Set();
    onlineUsers.set(uid, socketsSet);
  }
  socketsSet.add(socket.id);

  if (wasOffline && io) {
    io.emit('user:online', { userId: uid, role: normRole, timestamp: new Date().toISOString() });
  }
};

const removeSocketPresence = (socket) => {
  if (!socket?.user?._id) return;
  const uid = String(socket.user._id);
  const socketsSet = onlineUsers.get(uid);
  if (!socketsSet) return;
  socketsSet.delete(socket.id);
  if (socketsSet.size === 0) {
    onlineUsers.delete(uid);
    if (io) {
      io.emit('user:offline', { userId: uid, timestamp: new Date().toISOString() });
    }
  }
};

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
        return callback(new Error(`CORS error: Origin ${origin} not permitted.`));
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    transports: ['polling', 'websocket'],
  });

  // Authentication middleware (optional for guest customers, verifies admin/trainer/user identity if token provided)
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization && socket.handshake.headers.authorization.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (token && token !== 'null' && token !== 'undefined') {
        const jwtSecret = getJwtSecret();
        try {
          const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
          const userId = decoded.id || decoded._id;
          if (userId) {
            const user = await User.findById(userId).select('-password +passwordChangedAt');
            const changed = user && typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat);
            if (user && !changed && user.isActive !== false && String(user.status || '').toLowerCase() !== 'suspended') {
              socket.user = user;
            }
          }
        } catch (jwtErr) {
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

    if (socket.user) {
      joinUserRoomsAndPresence(socket, socket.user);
    }
    socket.join('public-room');

    // Allow SPA clients to authenticate or switch account on an open socket
    socket.on('authenticate', async (payload) => {
      try {
        const token = typeof payload === 'string' ? payload : payload?.token;
        if (!token || token === 'null' || token === 'undefined') {
          removeSocketPresence(socket);
          socket.user = null;
          return;
        }
        const jwtSecret = getJwtSecret();
        const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
        const userId = decoded.id || decoded._id;
        if (!userId) return;
        const user = await User.findById(userId).select('-password +passwordChangedAt');
        if (!user) return;
        if (typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat)) return;
        if (user.isActive === false || String(user.status || '').toLowerCase() === 'suspended') return;
        if (socket.user && String(socket.user._id) !== String(user._id)) {
          removeSocketPresence(socket);
          socket.leave(`user:${String(socket.user._id)}`);
          socket.leave('admin-room');
        }
        joinUserRoomsAndPresence(socket, user);
        socket.emit('authenticated', { userId: String(user._id), role: normalizeRole(user.role) });
      } catch (err) {
        // Ignore invalid token upgrades
      }
    });

    // Strict private booking conversation room: ONLY the booking's customer and assigned trainer may join (Admins excluded!)
    socket.on('join:booking-chat', async ({ bookingId } = {}, cb) => {
      try {
        if (!socket.user?._id || !bookingId) {
          if (typeof cb === 'function') cb({ ok: false, message: 'Unauthorized chat access' });
          return;
        }
        const booking = await Booking.findById(bookingId).select('user userId trainerId').lean();
        if (!booking) {
          if (typeof cb === 'function') cb({ ok: false, message: 'Booking not found' });
          return;
        }
        const uid = String(socket.user._id);
        const customerUid = String(booking.userId || booking.user || '');
        const trainerUid = String(booking.trainerId || '');
        if (uid !== customerUid && uid !== trainerUid) {
          if (typeof cb === 'function') cb({ ok: false, message: 'Private chat restricted to booking user and assigned trainer' });
          return;
        }
        socket.join(`chat:booking:${String(bookingId)}`);
        const peerId = uid === customerUid ? trainerUid : customerUid;
        if (typeof cb === 'function') {
          cb({ ok: true, peerOnline: peerId ? isUserOnline(peerId) : false });
        }
      } catch (err) {
        if (typeof cb === 'function') cb({ ok: false, message: err.message });
      }
    });

    socket.on('leave:booking-chat', ({ bookingId } = {}) => {
      if (bookingId) socket.leave(`chat:booking:${String(bookingId)}`);
    });

    socket.on('chat:typing', ({ bookingId, isTyping } = {}) => {
      if (!socket.user?._id || !bookingId) return;
      const room = `chat:booking:${String(bookingId)}`;
      if (socket.rooms.has(room)) {
        socket.to(room).emit('chat:typing', {
          bookingId: String(bookingId),
          userId: String(socket.user._id),
          isTyping: Boolean(isTyping),
        });
      }
    });

    socket.on('presence:check', (userIds = [], cb) => {
      if (typeof cb !== 'function') return;
      const result = {};
      (Array.isArray(userIds) ? userIds : []).forEach((id) => {
        if (id) result[String(id)] = isUserOnline(String(id));
      });
      cb(result);
    });

    socket.on('disconnect', (reason) => {
      removeSocketPresence(socket);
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

const isUserOnline = (userId) => {
  if (!userId) return false;
  const set = onlineUsers.get(String(userId));
  return Boolean(set && set.size > 0);
};

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

const emitToUser = (userId, event, data) => {
  try {
    if (!io || !userId) return;
    const payload = typeof data === 'object' && data !== null ? { ...data, timestamp: new Date().toISOString() } : data;
    io.to(`user:${String(userId)}`).emit(event, payload);
  } catch (err) {
    console.error(`[Socket.IO] emitToUser(${userId}, ${event}) error:`, err.message);
  }
};

const emitToAdmins = (event, data) => {
  try {
    if (!io) return;
    const payload = typeof data === 'object' && data !== null ? { ...data, timestamp: new Date().toISOString() } : data;
    io.to('admin-room').emit(event, payload);
  } catch (err) {
    console.error(`[Socket.IO] emitToAdmins(${event}) error:`, err.message);
  }
};

const emitToBookingChat = (bookingId, event, data) => {
  try {
    if (!io || !bookingId) return;
    const payload = typeof data === 'object' && data !== null ? { ...data, timestamp: new Date().toISOString() } : data;
    io.to(`chat:booking:${String(bookingId)}`).emit(event, payload);
  } catch (err) {
    console.error(`[Socket.IO] emitToBookingChat(${bookingId}, ${event}) error:`, err.message);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitSocketEvent,
  emitToUser,
  emitToAdmins,
  emitToBookingChat,
  isUserOnline,
  getOnlineUserIds,
};

