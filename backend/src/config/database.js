
import mongoose from 'mongoose';
import logger from '../utils/logger.js';
import { env } from './env.js';

const connectDB = async () => {
    try {
        if (!env.MONGO_URI) {
            throw new Error('MONGO_URI is not configured');
        }

        await mongoose.connect(env.MONGO_URI);

        logger.info('MongoDB connected successfully', {
            database: mongoose.connection.name,
        });
    } catch (error) {
        logger.error('MongoDB connection failed', {
            message: error.message,
        });

        throw error;
    }
};

export default connectDB;
