import mongoose from 'mongoose';

/**
 * Connect to MongoDB database via Mongoose
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer', {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`[MongoDB] Database Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('[MongoDB Error] Connection failure.');
    throw error;
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB Warning] Mongoose connection lost.');
});

mongoose.connection.on('error', (err) => {
  console.error('[MongoDB Error] Mongoose runtime error.', {
    name: err.name,
    code: err.code
  });
});

export default connectDB;
