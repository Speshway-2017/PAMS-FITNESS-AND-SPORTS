const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ROLES, normalizeRole } = require('../constants/roles');
const { getJwtSecret } = require('./securityMiddleware');

// Protect routes - verify Bearer Token
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token || token === 'null' || token === 'undefined') {
    console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - No token provided.`);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this resource. No token provided.',
    });
  }

  try {
    const jwtSecret = getJwtSecret();
    const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });

    const userId = decoded.id || decoded._id;
    if (!userId) {
      console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - Missing userId in token.`);
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload: missing user identifier.',
      });
    }

    const user = await User.findById(userId).select('-password +passwordChangedAt');
    if (!user) {
      console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - User ${userId} not found.`);
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: 'Password was recently changed. Please log in again.',
      });
    }

    if (user.isActive === false || String(user.status || '').toLowerCase() === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Account is suspended. Please contact Super Admin.',
      });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    const isExpired = error.name === 'TokenExpiredError';
    console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - Token error: ${error.message}`);
    return res.status(401).json({
      success: false,
      message: isExpired
        ? 'Authentication session has expired. Please log in again.'
        : 'Invalid or expired authentication token.',
    });
  }
};

// Grant access to specific roles (case-insensitive & supports both enum variants)
const authorize = (...roles) => {
  const allowed = roles.map((r) => normalizeRole(r));

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required.',
      });
    }

    const userRole = normalizeRole(req.user.role);

    // SUPER_ADMIN has platform-wide master bypass access
    if (userRole === ROLES.SUPER_ADMIN) {
      return next();
    }

    if (allowed.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: `Role (${req.user.role || 'none'}) is not authorized to access this resource.`,
    });
  };
};

// Superadmin-only guard
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || normalizeRole(req.user.role) !== ROLES.SUPER_ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'Restricted area: Super Admin privileges required.',
    });
  }
  next();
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
 * Prevents Fitness users from accessing Sports APIs, and Sports users from accessing Fitness APIs.
 * Super Admin always has universal access.
 */
const requireCategory = (requiredCategory) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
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
      success: false,
      message: `Forbidden: Access to ${requiredCategory} module is restricted for ${userDomain} users.`,
    });
  };
};

// Optional auth guard - populates req.user if valid token provided, but doesn't block guests
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token || token === 'null' || token === 'undefined') {
    req.user = null;
    return next();
  }

  try {
    const jwtSecret = getJwtSecret();
    const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    const userId = decoded.id || decoded._id;
    if (userId) {
      const user = await User.findById(userId).select('-password +passwordChangedAt');
      const changed = user && typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat);
      if (user && !changed && user.isActive !== false && String(user.status || '').toLowerCase() !== 'suspended') {
        req.user = user;
      }
    }
  } catch (e) {
    req.user = null;
  }
  return next();
};

module.exports = {
  protect,
  authorize,
  requireSuperAdmin,
  requireCategory,
  resolveUserDomain,
  optionalAuth,
  // Cross-compatibility aliases
  authenticateToken: protect,
  authorizeRoles: authorize,
  protectOptional: optionalAuth,
};
