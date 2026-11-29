import { Router } from 'express';
import authRoutes from './authRoutes.js';
import courseRoutes from './courseRoutes.js';
import taskRoutes from './taskRoutes.js';
import projectRoutes from './projectRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import plannerRoutes from './plannerRoutes.js';
import goalRoutes from './goalRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import workloadRoutes from './workloadRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import focusRoutes from './focusRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/tasks', taskRoutes);
router.use('/projects', projectRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/planner', plannerRoutes);
router.use('/goals', goalRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/workload', workloadRoutes);
router.use('/notifications', notificationRoutes);
router.use('/focus', focusRoutes);

export default router;
