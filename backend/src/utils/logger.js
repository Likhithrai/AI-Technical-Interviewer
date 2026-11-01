import { env } from '../config/env.js';

/**
 * Log Levels
 */
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

/**
 * Get current log level from environment
 */
const currentLogLevel = LOG_LEVELS[env.LOG_LEVEL.toUpperCase()] || LOG_LEVELS.INFO;

/**
 * Format log message with timestamp
 */
const formatMessage = (level, message, data = null) => {
  const timestamp = new Date().toISOString();
  const dataString = data ? ` | ${JSON.stringify(data)}` : '';
  return `[${timestamp}] [${level}] ${message}${dataString}`;
};

/**
 * Logger object with methods for different log levels
 */
const logger = {
  /**
   * Log error messages
   */
  error: (message, data = null) => {
    if (LOG_LEVELS.ERROR <= currentLogLevel) {
      console.error(formatMessage('ERROR', message, data));
    }
  },

  /**
   * Log warning messages
   */
  warn: (message, data = null) => {
    if (LOG_LEVELS.WARN <= currentLogLevel) {
      console.warn(formatMessage('WARN', message, data));
    }
  },

  /**
   * Log info messages
   */
  info: (message, data = null) => {
    if (LOG_LEVELS.INFO <= currentLogLevel) {
      console.log(formatMessage('INFO', message, data));
    }
  },

  /**
   * Log debug messages
   */
  debug: (message, data = null) => {
    if (LOG_LEVELS.DEBUG <= currentLogLevel) {
      console.log(formatMessage('DEBUG', message, data));
    }
  },
};

export default logger;
