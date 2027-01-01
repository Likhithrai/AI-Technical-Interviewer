
import mongoose from 'mongoose';
import { asyncHandler } from '../middleware/errorHandler.js';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

/**
 * GET /api/v1/health
 * Health check endpoint - Returns server and database status
 */
export const healthCheck = asyncHandler(async (req, res, _next) => {
  logger.info('Health check request received');

  const dbState = mongoose.connection.readyState;

  const databaseStatus = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const healthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: '1.0.0',
    checks: {
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        unit: 'MB',
      },
      database: {
        status: databaseStatus[dbState] || 'unknown',
        message:
          dbState === 1
            ? 'MongoDB connected successfully'
            : 'MongoDB is not connected',
      },
    },
  };

  sendSuccess(res, healthStatus, 'Server is healthy', HTTP_STATUS.OK);
});

export default {
  healthCheck,
};
