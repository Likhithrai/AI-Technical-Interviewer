import { randomUUID } from 'node:crypto';
import logger from '../utils/logger.js';

export const requestLogger = (req, res, next) => {
  const requestId = randomUUID();
  const startedAt = Date.now();
  res.setHeader('X-Request-Id', requestId);
  res.once('finish', () => {
    logger.info('http_request', {
      requestId,
      method: req.method,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt
    });
  });
  next();
};

export default requestLogger;