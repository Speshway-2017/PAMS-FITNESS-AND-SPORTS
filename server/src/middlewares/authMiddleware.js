const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ROLES, normalizeRole } = require('../constants/roles');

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
    const jwtSecret = process.env.JWT_SECRET || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure';
    const decoded = jwt.verify(token, jwtSecret);

    const userId = decoded.id || decoded._id;
    if (!userId) {
      console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - Missing userId in token.`);
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload: missing user identifier.',
      });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      console.warn(`[PROTECT 401] ${req.method} ${req.originalUrl} - User ${userId} not found.`);
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (user.status === 'suspended') {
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
    const jwtSecret = process.env.JWT_SECRET || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure';
    const decoded = jwt.verify(token, jwtSecret);
    const userId = decoded.id || decoded._id;
    if (userId) {
      const user = await User.findById(userId).select('-password');
      if (user && user.status !== 'suspended') {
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
  optionalAuth,
  // Cross-compatibility aliases
  authenticateToken: protect,
  authorizeRoles: authorize,
  protectOptional: optionalAuth,
};
