import mongoose from 'mongoose';
import logger from '../utils/logger.js';

/**
 * Connect to MongoDB database via Mongoose
 */
export const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer', {
    serverSelectionTimeoutMS: 5000,
  });

  logger.info('mongodb_connected', { database: conn.connection.name });
};

mongoose.connection.on('disconnected', () => {
  logger.warn('mongodb_disconnected');
});

mongoose.connection.on('error', (err) => {
  logger.error('mongodb_runtime_error', {
    name: err.name,
    code: err.code
  });
});

export default connectDB;
