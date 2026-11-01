import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

const positiveInteger = (value, fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const rateLimitKeyGenerator = req => {
  const userId = req.user?._id?.toString?.() || req.user?.id;
  if (userId) return `user:${userId}`;
  return `ip:${ipKeyGenerator(req.ip || req.socket?.remoteAddress || '127.0.0.1')}`;
};

export const createRouteRateLimiter = ({
  windowEnv,
  maxEnv,
  defaultWindowMs,
  defaultMax,
  message
}) => rateLimit({
  windowMs: positiveInteger(process.env[windowEnv], defaultWindowMs),
  limit: positiveInteger(process.env[maxEnv], defaultMax),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: rateLimitKeyGenerator,
  message: {
    success: false,
    statusCode: 429,
    message
  }
});

/**
 * Global API Rate Limiter
 * 100 requests per 15-minute window per IP
 */
export const globalRateLimiter = createRouteRateLimiter({
  windowEnv: 'RATE_LIMIT_WINDOW_MS',
  maxEnv: 'RATE_LIMIT_MAX_REQUESTS',
  defaultWindowMs: 15 * 60 * 1000,
  defaultMax: 100,
  message: 'Too many requests from this IP. Please try again after 15 minutes.'
});

export const authRateLimiter = createRouteRateLimiter({
  windowEnv: 'AUTH_RATE_LIMIT_WINDOW_MS',
  maxEnv: 'AUTH_RATE_LIMIT_MAX_REQUESTS',
  defaultWindowMs: 15 * 60 * 1000,
  defaultMax: 5,
  message: 'Too many authentication attempts. Please try again in 15 minutes.'
});

export const evaluationRateLimiter = createRouteRateLimiter({
  windowEnv: 'EVALUATION_RATE_LIMIT_WINDOW_MS',
  maxEnv: 'EVALUATION_RATE_LIMIT_MAX_REQUESTS',
  defaultWindowMs: 15 * 60 * 1000,
  defaultMax: 5,
  message: 'Too many interview evaluations. Please try again in 15 minutes.'
});

export const transcriptionRateLimiter = createRouteRateLimiter({
  windowEnv: 'TRANSCRIPTION_RATE_LIMIT_WINDOW_MS',
  maxEnv: 'TRANSCRIPTION_RATE_LIMIT_MAX_REQUESTS',
  defaultWindowMs: 15 * 60 * 1000,
  defaultMax: 5,
  message: 'Too many transcription requests. Please try again in 15 minutes.'
});

export default globalRateLimiter;
