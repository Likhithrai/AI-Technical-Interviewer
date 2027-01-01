import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../');

// Load .env file from root directory
dotenv.config({ path: path.join(rootDir, '.env') });

/**
 * Environment Configuration
 * Validates that required environment variables are set
 */
export const env = {
  // Environment
  NODE_ENV: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',

  // Server
  PORT: parseInt(process.env.PORT || '5000', 10),
  HOST: process.env.HOST || 'localhost',
  // Database
  MONGO_URI: process.env.MONGO_URI,

  // Frontend CORS
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: parseInt(
    process.env.RATE_LIMIT_WINDOW_MS || '900000',
    10
  ),
  RATE_LIMIT_MAX_REQUESTS: parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || '100',
    10
  ),

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'debug',

  // API
  API_VERSION: process.env.API_VERSION || 'v1',
};

/**
 * Validate critical environment variables
 */
export const validateEnv = () => {
  const requiredVars = ['NODE_ENV', 'PORT'];
  const missing = requiredVars.filter((v) => !process.env[v]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
};

export default env;
