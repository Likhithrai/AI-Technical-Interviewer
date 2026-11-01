import rateLimit from 'express-rate-limit';

/**
 * Rate Limiter for Code Execution Endpoint
 * Max 10 code runs per 1-minute window per IP
 */
export const codeRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 code executions per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Rate limit exceeded: Maximum 10 code executions per minute. Please wait 60 seconds.'
  }
});

export default codeRateLimiter;
