import { z } from 'zod';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

const emptyObjectSchema = z.object({}).strict();

export const validateRequest = (schemas = {}) => (req, _res, next) => {
  const sections = {
    params: schemas.params || emptyObjectSchema,
    query: schemas.query || emptyObjectSchema,
    body: schemas.body || emptyObjectSchema
  };

  for (const [section, schema] of Object.entries(sections)) {
    const result = schema.safeParse(req[section] ?? {});
    if (!result.success) {
      const details = result.error.issues.map(issue =>
        `${section}${issue.path.length ? `.${issue.path.join('.')}` : ''}: ${issue.message}`
      );
      logger.warn('request_validation_failed', { section, issues: details });
      return next(new ApiError(400, 'Request validation failed.', details));
    }
  }

  next();
};

export default validateRequest;