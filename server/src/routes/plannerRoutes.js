import { Router } from 'express';
import * as plannerController from '../controllers/plannerController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/events', plannerController.getEvents);

export default router;

