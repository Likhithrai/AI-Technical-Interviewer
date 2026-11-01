import { Router } from 'express';
import { getHealthStatus } from '../controllers/healthController.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

// GET /api/v1/health
router.get('/', validateRequest(), getHealthStatus);

export default router;
