import express from 'express';
import { env, validateEnv } from './config/env.js';
import connectDB from './config/database.js';
import logger from './utils/logger.js';
import apiV1Routes from './routes/v1/index.js';
import {
  requestLogger,
  securityMiddleware,
  apiLimiter,
  errorHandler,
  notFoundHandler,
} from './middleware/index.js';

/**
 * Validate environment variables before starting
 */
try {
  validateEnv();
  logger.info('Environment variables validated successfully');
} catch (error) {
  logger.error('Environment validation failed', error.message);
  process.exit(1);
}

/**
 * Create Express application
 */
const app = express();

/**
 * ===============================================
 * MIDDLEWARE CONFIGURATION
 * ===============================================
 */

/**
 * 1. Request ID Middleware
 * Adds unique ID to each request for tracing
 */
app.use((req, res, next) => {
  req.id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  next();
});

/**
 * 2. Request Logging
 * Log all incoming requests
 */
app.use(requestLogger);

/**
 * 3. Security Middleware
 * Apply helmet, CORS, compression, cookie-parser
 */
app.use(...securityMiddleware);

/**
 * 4. Body Parser Middleware
 * Parse incoming JSON requests
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/**
 * 5. Rate Limiting
 * Apply general API rate limiter
 */
app.use(apiLimiter);

/**
 * ===============================================
 * ROUTES
 * ===============================================
 */

/**
 * API V1 Routes
 * All API endpoints under /api/v1
 */
app.use(`/api/${env.API_VERSION}`, apiV1Routes);

/**
 * ===============================================
 * ERROR HANDLING
 * ===============================================
 */

/**
 * 404 Not Found Handler
 * Catches undefined routes
 */
app.use(notFoundHandler);

/**
 * Global Error Handler
 * Catches all errors and formats response
 */
app.use(errorHandler);

/**
 * ===============================================
 * SERVER STARTUP
 * ===============================================
 */

/**
 * Start Express server
 */

/**
 * Start database connection and Express server
 */
let server;

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the server
    await connectDB();

    server = app.listen(env.PORT, '0.0.0.0', () => {
      logger.info('🚀 Server started successfully', {
        environment: env.NODE_ENV,
        host: '0.0.0.0',
        port: env.PORT,
        apiUrl: `http://localhost:${env.PORT}/api/${env.API_VERSION}`,
      });
    });
  } catch (error) {
    logger.error('Server startup failed', error);
    process.exit(1);
  }
};

startServer();


/**
 * Handle graceful shutdown
 */
const gracefulShutdown = (signal) => {
  logger.info(`${signal} signal received: closing HTTP server`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', { promise, reason });
  process.exit(1);
});

export default app;
