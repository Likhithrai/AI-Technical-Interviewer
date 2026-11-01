import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import logger from './utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });
const { default: app } = await import('./app.js');

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception. Shutting down.', { name: err.name, code: err.code });
  process.exit(1);
});

const PORT = process.env.PORT || 5000;
const geminiKey = process.env.GEMINI_API_KEY || '';
logger.info('[Gemini startup check] configured: %s, keyLength: %d', Boolean(geminiKey), geminiKey.length);

const startServer = async () => {
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI must be configured in production.');
    }

    const configuredOrigins = (process.env.CORS_ORIGINS || '')
      .split(',')
      .map(origin => origin.trim())
      .filter(Boolean);
    if (!configuredOrigins.length || configuredOrigins.some(origin => {
      try {
        const parsedOrigin = new URL(origin);
        return parsedOrigin.protocol !== 'https:' ||
          parsedOrigin.origin !== origin ||
          parsedOrigin.username ||
          parsedOrigin.password;
      } catch {
        return true;
      }
    })) {
      throw new Error('CORS_ORIGINS must contain only valid HTTPS origins in production.');
    }
  }

  const missingSecrets = ['ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET'].filter(name => {
    const secret = process.env[name];
    return !secret || secret.length < 32 || /^(your_|replace_|change_me|placeholder)/i.test(secret);
  });
  if (missingSecrets.length) {
    throw new Error(`Configure strong values for: ${missingSecrets.join(', ')}.`);
  }

  await connectDB();
  return app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    logger.info(`Health check endpoint: http://localhost:${PORT}/api/v1/health`);
  });
};

const serverPromise = startServer().catch(error => {
  logger.error('Server startup failed.', { name: error.name, code: error.code });
  process.exit(1);
});

// Handle Unhandled Promise Rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled promise rejection. Shutting down.', { name: err?.name, code: err?.code });
  serverPromise.then(server => server?.close()).finally(() => process.exit(1));
});
