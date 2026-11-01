import rateLimit from 'express-rate-limit';

/**
 * Global API Rate Limiter
 * 100 requests per 15-minute window per IP
 */
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

const createRouteRateLimiter = (max, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message
  }
});

export const authRateLimiter = createRouteRateLimiter(
  10,
  'Too many authentication attempts. Please try again in 15 minutes.'
);

export const evaluationRateLimiter = createRouteRateLimiter(
  5,
  'Too many interview evaluations. Please try again in 15 minutes.'
);

export const transcriptionRateLimiter = createRouteRateLimiter(
  10,
  'Too many transcription requests. Please try again in 15 minutes.'
);

export default globalRateLimiter;
