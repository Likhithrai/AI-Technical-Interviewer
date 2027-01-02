import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import v1Routes from './routes/index.js';
import globalRateLimiter from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';
import ApiError from './utils/ApiError.js';
import { validateRequest } from './middleware/validateRequest.js';
import { requestLogger } from './middleware/requestLogger.js';
import { getHealthStatus, getReadinessStatus } from './controllers/healthController.js';

const app = express();

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Security Middleware
app.use(helmet());
app.use(requestLogger);

// CORS Configuration
const configuredOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(configuredOrigins.length
  ? configuredOrigins
  : process.env.NODE_ENV === 'production'
    ? []
    : ['http://localhost:5173']);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
    } else {
      callback(new ApiError(403, 'Origin not allowed by CORS.'));
    }
  },
  credentials: true
}));

// Body Parsing & Utilities
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(compression());

// Rate Limiting
app.use('/api', globalRateLimiter);

// API Version 1 Routes
app.use('/api/v1', v1Routes);

app.get('/health', validateRequest(), getHealthStatus);
app.get('/ready', validateRequest(), getReadinessStatus);

// Root API status
app.get('/', validateRequest(), (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Technical Interviewer API is running',
    status: 'healthy'
  });
});

// 404 Route Not Found Handler
app.use((req, res, next) => {
  next(new ApiError(404, `Cannot ${req.method} this route - Resource not found`));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

export default app;
