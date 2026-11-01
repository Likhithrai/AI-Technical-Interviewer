import mongoose from 'mongoose';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * @desc    Get System Health & Database Connection Status
 * @route   GET /api/v1/health
 * @access  Public
 */
export const getHealthStatus = (req, res) => {
  const dbStates = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  const healthInfo = {
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStates[mongoose.connection.readyState] || 'Unknown',
      connected: mongoose.connection.readyState === 1
    }
  };

  res.status(200).json(new ApiResponse(200, healthInfo, 'System operational'));
};

export default { getHealthStatus };
