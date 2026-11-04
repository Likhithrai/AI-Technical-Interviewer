import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

/**
 * Centralized Error Handling Middleware
 */
export const errorHandler = (err, req, res, _next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || (
      error.type === 'entity.parse.failed' || error.name === 'ValidationError'
        ? 400
        : error.type === 'entity.too.large'
          ? 413
          : 500
    );
    const message = statusCode >= 500
      ? 'Internal Server Error'
      : statusCode === 400
        ? 'Request validation failed.'
        : statusCode === 413
          ? 'Request exceeds the allowed size.'
          : error.message || 'Request failed.';
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    ...(error.errors?.length > 0 && { errors: error.errors })
  };

  logger.error('http_error', {
    method: req.method,
    statusCode: error.statusCode,
    errorType: err?.type,
    errorName: err?.name
  });

  res.status(error.statusCode).json(response);
};

export default errorHandler;
