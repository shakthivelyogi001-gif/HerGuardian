import rateLimit from 'express-rate-limit';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // allow more login attempts during development/testing
  message: 'Too many login attempts, please try again later.',
  skipSuccessfulRequests: true,
});

export const sosLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1, // 1 SOS request per minute per user
  message: 'SOS alerts are rate-limited. Please wait before sending another.',
  keyGenerator: (req, res) => req.userId, // Rate limit by userId
});

export const locationUpdateLimiter = rateLimit({
  windowMs: 5 * 1000, // 5 seconds
  max: 10, // 10 updates per 5 seconds
  keyGenerator: (req, res) => req.userId,
});
