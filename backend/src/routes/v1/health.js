import { Router } from 'express';
import { healthCheck } from '../../controllers/healthController.js';

const router = Router();

/**
 * GET /api/v1/health
 * Health check endpoint - Returns server status
 */
router.get('/', healthCheck);

export default router;
