import { createRouteRateLimiter } from './rateLimiter.js';

/**
 * Rate Limiter for Code Execution Endpoint
 * Max 10 code runs per 1-minute window per IP
 */
export const codeRateLimiter = createRouteRateLimiter({
  windowEnv: 'CODE_EXECUTION_RATE_LIMIT_WINDOW_MS',
  maxEnv: 'CODE_EXECUTION_RATE_LIMIT_MAX_REQUESTS',
  defaultWindowMs: 60 * 1000,
  defaultMax: 10,
  message: 'Rate limit exceeded: Maximum 10 code executions per minute. Please wait 60 seconds.'
});

export default codeRateLimiter;
