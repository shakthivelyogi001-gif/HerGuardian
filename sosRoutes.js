import express from 'express';
import {
	triggerSOS,
	triggerEmergencySOS,
	getSOSHistory,
	getSOSEventDetails,
	acknowledgeSOSAlertController,
	cancelSOS,
} from '../controllers/sosController.js';
import { verifyToken, verifyGuardianOrAdmin } from '../middleware/auth.js';
import { sosLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/trigger', verifyToken, sosLimiter, triggerSOS);
router.post('/emergency', verifyToken, sosLimiter, triggerEmergencySOS);
router.get('/history', verifyToken, getSOSHistory);
router.get('/:sosEventId', verifyToken, getSOSEventDetails);
router.post('/:sosEventId/acknowledge', verifyToken, verifyGuardianOrAdmin, acknowledgeSOSAlertController);
router.post('/:sosEventId/cancel', verifyToken, cancelSOS);

export default router;
