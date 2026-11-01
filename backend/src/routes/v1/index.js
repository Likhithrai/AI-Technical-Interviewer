import { Router } from 'express';
import healthRoutes from './health.js';

const router = Router();

/**
 * Health Check Routes
 */
router.use('/health', healthRoutes);

/**
 * TODO: Routes to be implemented in Module 2+
 * router.use('/auth', authRoutes);
 * router.use('/interview', interviewRoutes);
 * router.use('/user', userRoutes);
 */

export default router;
