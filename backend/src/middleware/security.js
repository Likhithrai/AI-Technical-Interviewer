import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from '../config/env.js';

/**
 * Helmet Middleware - Sets security HTTP headers
 * Protects against: XSS, clickjacking, MIME-sniffing, etc.
 */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  hsts: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true,
  },
});

/**
 * CORS Middleware - Allows frontend to communicate with backend
 * Restricts to specific frontend URLs only
 */
export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Allow requests from frontend URL and localhost for development
    const allowedOrigins = [
      env.FRONTEND_URL,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS policy'));
    }
  },
  credentials: true, // Allow cookies to be sent
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
});

/**
 * Compression Middleware - Compresses responses to reduce bandwidth
 */
export const compressionMiddleware = compression({
  level: 6, // Balance between speed and compression ratio
  threshold: 1024, // Only compress responses larger than 1KB
});

/**
 * Cookie Parser Middleware - Parses Cookie header
 */
export const cookieParserMiddleware = cookieParser();

/**
 * Security headers middleware aggregator
 * Apply all security middlewares in sequence
 */
export const securityMiddleware = [
  helmetMiddleware,
  corsMiddleware,
  compressionMiddleware,
  cookieParserMiddleware,
];

export default securityMiddleware;
