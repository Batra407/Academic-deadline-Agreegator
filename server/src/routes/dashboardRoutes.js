import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/overview', dashboardController.getOverview);
router.get('/timeline', dashboardController.getTimeline);

export default router;

