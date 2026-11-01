import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import questionRoutes from './questionRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import codeRoutes from './codeRoutes.js';
import speechRoutes from './speechRoutes.js';

const router = Router();

// Version 1 Routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/questions', questionRoutes);
router.use('/interviews', interviewRoutes);
router.use('/code', codeRoutes);
router.use('/speech', speechRoutes);

export default router;
