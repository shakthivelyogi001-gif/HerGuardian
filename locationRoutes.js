import express from 'express';
import {
  updateLocation,
  getLiveLocation,
  getMyTrackingLink,
  getLocationHistoryController,
  startLocationSharingController,
  stopLocationSharingController,
  reportIncident,
  getHeatmap,
  getPublicLiveTrackingPage,
  getPublicLiveTrackingData,
} from '../controllers/locationController.js';
import { verifyToken } from '../middleware/auth.js';
import { locationUpdateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/update', verifyToken, locationUpdateLimiter, updateLocation);
router.get('/live/:userId', getLiveLocation);
router.get('/tracking-link', verifyToken, getMyTrackingLink);
router.get('/track/:token', getPublicLiveTrackingPage);
router.get('/track/:token/data', getPublicLiveTrackingData);
router.get('/history', verifyToken, getLocationHistoryController);
router.post('/sharing/start', verifyToken, startLocationSharingController);
router.post('/sharing/stop', verifyToken, stopLocationSharingController);
router.post('/incident/report', verifyToken, reportIncident);
router.get('/heatmap', getHeatmap);

export default router;
