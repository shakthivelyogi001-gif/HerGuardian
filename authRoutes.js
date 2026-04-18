import express from 'express';
import { register, login, updateDeviceToken, updateSOSSettings, getUserProfile, deleteUserAccount } from '../controllers/authController.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/device-token', verifyToken, updateDeviceToken);
router.post('/sos-settings', verifyToken, updateSOSSettings);
router.get('/profile', verifyToken, getUserProfile);
router.delete('/account', verifyToken, deleteUserAccount);

export default router;
