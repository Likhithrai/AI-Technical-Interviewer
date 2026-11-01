import { HTTP_STATUS, MESSAGES } from '../config/constants.js';

/**
 * Format success response
 * Consistency: all success responses follow this structure
 */
export const successResponse = (data, message = MESSAGES.SUCCESS, statusCode = HTTP_STATUS.OK) => {
  return {
    success: true,
    message,
    data,
    statusCode,
    timestamp: new Date().toISOString(),
  };
};

/**
 * Format error response
 * Consistency: all error responses follow this structure
 */
export const errorResponse = (
  message = MESSAGES.SERVER_ERROR,
  statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  type = 'INTERNAL_ERROR'
) => {
  return {
    success: false,
    error: {
      type,
      message,
      statusCode,
      timestamp: new Date().toISOString(),
    },
  };
};

/**
 * Send success response from controller
 * Usage: res.status(200).json(sendSuccess(data, message))
 */
export const sendSuccess = (res, data, message = MESSAGES.SUCCESS, statusCode = HTTP_STATUS.OK) => {
  res.status(statusCode).json(successResponse(data, message, statusCode));
};

/**
 * Send error response from controller
 * Usage: res.status(400).json(sendError(res, message, statusCode, errorType))
 */
export const sendError = (
  res,
  message = MESSAGES.SERVER_ERROR,
  statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  type = 'INTERNAL_ERROR'
) => {
  res.status(statusCode).json(errorResponse(message, statusCode, type));
};

export default {
  successResponse,
  errorResponse,
  sendSuccess,
  sendError,
};
