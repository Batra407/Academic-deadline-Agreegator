import { Router } from 'express';
import * as focusController from '../controllers/focusController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.post('/start', focusController.start);
router.post('/:id/pause', focusController.pause);
router.post('/:id/resume', focusController.resume);
router.post('/:id/complete', focusController.complete);
router.get('/history', focusController.getHistory);

export default router;

