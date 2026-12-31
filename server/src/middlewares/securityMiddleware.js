const mongoose = require('mongoose');

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB query operator keys (`$...`), dot-notation keys,
 * prototype-pollution keys, and NUL bytes from objects/arrays in place
 * (Express 5 compatible: never reassigns `req.query`).
 */
const sanitizeValueInPlace = (value, depth = 0) => {
  if (depth > 12 || value == null) return value;

  if (typeof value === 'string') {
    return value.includes('\0') ? value.replace(/\0/g, '') : value;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      value[i] = sanitizeValueInPlace(value[i], depth + 1);
    }
    return value;
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value);
    for (const key of keys) {
      if (
        DANGEROUS_KEYS.has(key) ||
        key.startsWith('$') ||
        key.includes('.')
      ) {
        delete value[key];
        continue;
      }
      value[key] = sanitizeValueInPlace(value[key], depth + 1);
    }
    return value;
  }

  return value;
};

/**
 * Express middleware preventing NoSQL operator injection (`$where`, `$ne`, `$gt`, `$regex`),
 * prototype pollution (`__proto__`, `constructor`, `prototype`), and NUL byte injection.
 */
const sanitizeRequest = (req, res, next) => {
  try {
    if (req.body && typeof req.body === 'object') {
      sanitizeValueInPlace(req.body);
    }
    if (req.query && typeof req.query === 'object') {
      sanitizeValueInPlace(req.query);
    }
    if (req.params && typeof req.params === 'object') {
      sanitizeValueInPlace(req.params);
    }
  } catch (err) {
    return res.status(400).json({
      status: 'error',
      success: false,
      message: 'Malformed request payload.',
    });
  }
  return next();
};

/**
 * Escape user input before building a RegExp to prevent ReDoS / regex injection.
 */
const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Middleware validating `:id` route parameters when Mongoose ObjectId format is required.
 */
const validateObjectIdParam = (paramName = 'id') => (req, res, next) => {
  const val = req.params?.[paramName];
  if (val && !mongoose.Types.ObjectId.isValid(val)) {
    return res.status(400).json({
      status: 'error',
      success: false,
      message: `Invalid identifier format for parameter "${paramName}".`,
    });
  }
  return next();
};

/**
 * Resolves the strict JWT secret; logs an error if using dev fallback in production.
 */
let warnedMissingSecret = false;
const getJwtSecret = () => {
  const envSecret = process.env.JWT_SECRET && String(process.env.JWT_SECRET).trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.error('🚨 SECURITY WARNING: JWT_SECRET is missing or weak in production environment!');
  }
  return envSecret || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure';
};

module.exports = {
  sanitizeRequest,
  sanitizeValueInPlace,
  escapeRegex,
  validateObjectIdParam,
  getJwtSecret,
};
