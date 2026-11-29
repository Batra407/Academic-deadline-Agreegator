import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/overview', analyticsController.getOverview);
router.get('/courses', analyticsController.getCourses);
router.get('/productivity', analyticsController.getProductivity);

export default router;

