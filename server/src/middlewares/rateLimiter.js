const rateLimit = require('express-rate-limit');

const isLocalRequest = (req) => {
  const ip = req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || '';
  return (
    ip.includes('127.0.0.1') ||
    ip.includes('::1') ||
    ip.includes('localhost') ||
    !process.env.NODE_ENV ||
    process.env.NODE_ENV === 'development' ||
    req.hostname === 'localhost' ||
    Boolean(req.headers.host && req.headers.host.includes('localhost'))
  );
};

// Strict limiter for authentication & credential-sensitive routes (brute-force defense)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isLocalRequest,
  message: {
    status: 'error',
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

// Limiter for OTP generation
const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isLocalRequest,
  message: {
    status: 'error',
    message: 'Too many OTP requests. Please wait a few minutes before trying again.',
  },
});

// General API limiter for all /api endpoints
const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isLocalRequest,
  message: {
    status: 'error',
    message: 'Too many requests from this client. Please slow down.',
  },
});

module.exports = {
  authLimiter,
  otpLimiter,
  generalApiLimiter,
};
