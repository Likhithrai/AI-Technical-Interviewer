import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { HTTP_STATUS, MESSAGES } from '../config/constants.js';

/**
 * General API Rate Limiter
 * Limits: 100 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS, // 15 minutes
  max: env.RATE_LIMIT_MAX_REQUESTS, // 100 requests per window
  message: MESSAGES.INVALID_REQUEST,
  statusCode: HTTP_STATUS.BAD_REQUEST,
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => {
    // Don't rate limit health checks
    return req.path === '/health';
  },
  keyGenerator: (req) => {
    // Use IP address as key
    return req.ip || req.connection.remoteAddress;
  },
  handler: (req, res) => {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        type: 'RATE_LIMIT_ERROR',
        message: 'Too many requests, please try again later',
        retryAfter: req.rateLimit.resetTime,
      },
    });
  },
});

/**
 * Strict Rate Limiter for Authentication Routes
 * Limits: 5 requests per 15 minutes per IP
 * Prevents brute force attacks on login/signup
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later',
  statusCode: HTTP_STATUS.BAD_REQUEST,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || req.connection.remoteAddress,
  handler: (req, res) => {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        type: 'AUTH_RATE_LIMIT_ERROR',
        message: 'Too many login attempts. Please try again in 15 minutes',
        retryAfter: req.rateLimit.resetTime,
      },
    });
  },
});

export default apiLimiter;
