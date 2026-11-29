import { Router } from 'express';
import * as workloadController from '../controllers/workloadController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/weekly', workloadController.getWeekly);

export default router;

