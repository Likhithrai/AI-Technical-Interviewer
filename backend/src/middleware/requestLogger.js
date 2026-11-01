import morgan from 'morgan';
import logger from '../utils/logger.js';

/**
 * Custom Morgan stream for logging
 */
const morganStream = {
  write: (message) => {
    // Remove newline from morgan output
    logger.info(message.trim());
  },
};

/**
 * Morgan token for request ID (can be used for tracing)
 */
morgan.token('request-id', (req) => req.id || 'N/A');

/**
 * Custom Morgan format for development
 * Shows: method, url, status, response-time, request-size, response-size
 */
const devFormat =
  ':request-id | :method :url | Status: :status | :response-time ms';

/**
 * Custom Morgan format for production
 * JSON format for easier log parsing
 */
const prodFormat = (tokens, req, res) => {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    requestId: tokens['request-id'](req, res),
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: tokens.status(req, res),
    responseTime: tokens['response-time'](req, res),
    contentLength: tokens.res(req, res, 'content-length'),
    userAgent: req.get('user-agent'),
  });
};

/**
 * Create Morgan middleware
 * Uses different formats for development vs production
 */
export const requestLogger =
  process.env.NODE_ENV === 'production'
    ? morgan(prodFormat, { stream: morganStream })
    : morgan(devFormat, { stream: morganStream });

export default requestLogger;
