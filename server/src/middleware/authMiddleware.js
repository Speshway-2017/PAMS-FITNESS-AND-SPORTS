const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLES, normalizeRole } = require('../constants/roles');
const { getJwtSecret } = require('../middlewares/securityMiddleware');

/**
 * Middleware to authenticate requests using a Bearer JWT.
 * Returns 401 Unauthorized if token is missing, invalid, or expired.
 */
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn(`[AUTH_TOKEN 401] ${req.method} ${req.originalUrl} - No Bearer authorization header provided.`);
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required. No authorization token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token || token === 'null' || token === 'undefined') {
      console.warn(`[AUTH_TOKEN 401] ${req.method} ${req.originalUrl} - Token is empty/null/undefined.`);
      return res.status(401).json({
        status: 'error',
        message: 'Authentication token is empty or invalid.',
      });
    }

    const jwtSecret = getJwtSecret();
    let decoded;
    try {
      decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    } catch (err) {
      const isExpired = err.name === 'TokenExpiredError';
      console.warn(`[AUTH_TOKEN 401] ${req.method} ${req.originalUrl} - Token verification error: ${err.message}`);
      return res.status(401).json({
        status: 'error',
        message: isExpired
          ? 'Authentication session has expired. Please log in again.'
          : 'Invalid authentication token.',
      });
    }

    const userId = decoded.id || decoded._id;
    if (!userId) {
      console.warn(`[AUTH_TOKEN 401] ${req.method} ${req.originalUrl} - Missing userId in decoded payload.`);
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token payload: missing user identifier.',
      });
    }

    // Look up the user in database to ensure account is active and role is fresh
    const user = await User.findById(userId).select('-password +passwordChangedAt');
    if (!user) {
      console.warn(`[AUTH_TOKEN 401] ${req.method} ${req.originalUrl} - User ${userId} not found in database.`);
      return res.status(401).json({
        status: 'error',
        message: 'User account not found or deactivated.',
      });
    }

    if (typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        status: 'error',
        message: 'Password was recently changed. Please log in again.',
      });
    }

    if (user.isActive === false || String(user.status || '').toLowerCase() === 'suspended') {
      return res.status(403).json({
        status: 'error',
        message: 'Account is suspended. Please contact Super Admin.',
      });
    }

    // Attach user object to request
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during authentication verification.',
    });
  }
};

/**
 * Middleware to restrict access based on allowed roles.
 * Returns 403 Forbidden if user does not have permission.
 * - SUPER_ADMIN has master platform-level access across all routes.
 * - ADMIN has operational administrative access.
 * - RECEPTIONIST has front-desk/operations access.
 * - TRAINER has coaching/training session access.
 * - CUSTOMER has athlete access.
 */
const authorizeRoles = (...roles) => {
  const allowed = roles.map((r) => normalizeRole(r));

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized: Authentication required.',
      });
    }

    const userRole = normalizeRole(req.user.role);

    // SUPER_ADMIN has master bypass access across platform operations
    if (userRole === ROLES.SUPER_ADMIN) {
      return next();
    }

    // If allowed roles includes user's normalized role
    if (allowed.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      status: 'error',
      message: `Forbidden: Access restricted. Role '${req.user.role}' does not have sufficient permissions.`,
    });
  };
};

/**
 * Helper to resolve the user's category/domain: 'fitness' | 'sports' | 'all'
 */
const resolveUserDomain = (user) => {
  if (!user) return 'all';
  const role = normalizeRole(user.role);
  if (role === ROLES.SUPER_ADMIN) return 'all';

  const adminDomain = String(user.adminDomain || '').toLowerCase().trim();
  const assignedService = String(user.assignedService || '').toLowerCase().trim();
  const department = String(user.department || '').toLowerCase().trim();
  const sport = String(user.sport || '').toLowerCase().trim();
  const spec = String(user.specialization || user.spec || '').toLowerCase().trim();
  const assignedSports = Array.isArray(user.assignedSports) ? user.assignedSports : [];

  const sportsKeywords = /sport|badminton|cricket|football|swimming|turf|court|tennis|basketball|athletics|pickleball/i;
  const gymKeywords = /fitness|gym|yoga|zumba|crossfit|bodybuilding|powerlifting|cardio|hiit|hypertrophy/i;

  if (
    adminDomain === 'sports' ||
    assignedService === 'sports' ||
    department === 'sports' ||
    role === 'sports-admin' ||
    (sport && sport !== 'none') ||
    assignedSports.length > 0 ||
    sportsKeywords.test(assignedService) ||
    sportsKeywords.test(spec)
  ) {
    return 'sports';
  }

  if (
    adminDomain === 'fitness' ||
    assignedService === 'fitness' ||
    assignedService === 'gym' ||
    department === 'fitness' ||
    gymKeywords.test(assignedService) ||
    gymKeywords.test(spec)
  ) {
    return 'fitness';
  }

  return 'all';
};

/**
 * Middleware to restrict access based on allowed category/module ('fitness' or 'sports').
 */
const requireCategory = (requiredCategory) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized: Authentication required.',
      });
    }

    const userRole = normalizeRole(req.user.role);
    if (userRole === ROLES.SUPER_ADMIN) {
      return next();
    }

    const userDomain = resolveUserDomain(req.user);
    if (userDomain === 'all' || userDomain === requiredCategory.toLowerCase()) {
      return next();
    }

    return res.status(403).json({
      status: 'error',
      message: `Forbidden: Access to ${requiredCategory} module is restricted for ${userDomain} users.`,
    });
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  resolveUserDomain,
  requireCategory,
  protect: authenticateToken,
  authorize: authorizeRoles,
};
