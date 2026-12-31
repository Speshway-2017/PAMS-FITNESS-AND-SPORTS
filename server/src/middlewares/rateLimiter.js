const rateLimit = require('express-rate-limit');

const isLoopbackNonProd = (req) => {
  if (process.env.NODE_ENV === 'production') return false;
  const ip = String(req.ip || req.socket?.remoteAddress || '');
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
};

// Strict limiter for authentication & credential-sensitive routes (brute-force defense)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: (req) => (isLoopbackNonProd(req) ? 200 : 30),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

// Strict limiter for OTP & password-reset dispatch
const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: (req) => (isLoopbackNonProd(req) ? 50 : 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many OTP requests. Please wait a few minutes before trying again.',
  },
});

// Limiter for public lead / enquiry & upload endpoints
const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: (req) => (isLoopbackNonProd(req) ? 100 : 25),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many submissions from this client. Please try again later.',
  },
});

// General API limiter for all /api endpoints
const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: (req) => (isLoopbackNonProd(req) ? 5000 : 1200),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this client. Please slow down.',
  },
});

module.exports = {
  authLimiter,
  otpLimiter,
  leadLimiter,
  generalApiLimiter,
};
