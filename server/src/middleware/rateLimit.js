const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  // Keep session reads fast; throttle credential/password POSTs.
  skip: (req) => req.method === 'GET' || req.method === 'OPTIONS' || req.method === 'HEAD',
  message: { message: 'Too many auth attempts. Please try again later.' },
});

const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

const leadsLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many inquiries from this network. Please try again later.' },
});

module.exports = {
  authLimiter,
  publicWriteLimiter,
  leadsLimiter,
};
