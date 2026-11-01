import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

/**
 * Centralized Error Handling Middleware
 */
export const errorHandler = (err, req, res, _next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || (error.name === 'ValidationError' ? 400 : 500);
    const message = statusCode >= 500 ? 'Internal Server Error' : error.message || 'Request failed.';
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    ...(error.errors?.length > 0 && { errors: error.errors })
  };

  logger.error(`[${req.method}] ${req.originalUrl} - ${error.statusCode}`);

  res.status(error.statusCode).json(response);
};

export default errorHandler;
