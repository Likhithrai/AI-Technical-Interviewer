import { HTTP_STATUS, ERROR_TYPES, MESSAGES } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * Custom AppError class for consistent error handling
 */
export class AppError extends Error {
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, type = ERROR_TYPES.INTERNAL_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.type = type;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error handling middleware
 * Catches all errors and formats response consistently
 */
export const errorHandler = (err, req, res, _next) => {
  // Log error
  logger.error('Error caught by middleware', {
    message: err.message,
    statusCode: err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
    type: err.type || ERROR_TYPES.INTERNAL_ERROR,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  // Determine error response
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = err.message || MESSAGES.SERVER_ERROR;
  const type = err.type || ERROR_TYPES.INTERNAL_ERROR;

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      type,
      message,
      statusCode,
      timestamp: err.timestamp || new Date().toISOString(),
    },
    // Include stack trace only in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Async error wrapper - wraps async route handlers to catch errors
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * 404 Not Found handler - catches undefined routes
 */
export const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route not found: ${req.originalUrl}`,
    HTTP_STATUS.NOT_FOUND,
    ERROR_TYPES.NOT_FOUND_ERROR
  );
  next(error);
};

export default errorHandler;
