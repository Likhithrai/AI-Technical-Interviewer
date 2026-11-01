import mongoose from 'mongoose';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * @desc    Get System Health & Database Connection Status
 * @route   GET /api/v1/health
 * @access  Public
 */
export const getHealthStatus = (req, res) => {
  res.status(200).json(new ApiResponse(200, { status: 'UP' }, 'System operational'));
};

export const getReadinessStatus = (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  const status = ready ? 200 : 503;
  res.status(status).json(new ApiResponse(status, { status: ready ? 'READY' : 'NOT_READY' }));
};

export default { getHealthStatus, getReadinessStatus };
