import { triggerSOSAlert, acknowledgeSOSAlert, cancelSOSAlert } from '../services/sosService.js';
import { updateUserLocation, startLocationSharing } from '../services/locationService.js';
import { sendSMSAlert } from '../services/twilioService.js';
import Contact from '../models/Contact.js';
import User from '../models/User.js';
import SOSEvent from '../models/SOSEvent.js';
import { createLiveTrackingToken } from '../services/trackingLinkService.js';

const MIN_TRACKING_ACCESS_MS = 60 * 60 * 1000;

const getPublicBaseUrl = (req) => {
  return process.env.PUBLIC_API_BASE_URL || process.env.API_PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`;
};

const createTrackingLinkForUser = (req, userId) => {
  const token = createLiveTrackingToken({ userId, minAccessMs: MIN_TRACKING_ACCESS_MS });
  return `${getPublicBaseUrl(req)}/api/location/track/${token}`;
};

export const triggerSOS = async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Location coordinates required' });
    }

    const trackingLink = createTrackingLinkForUser(req, req.userId);
    const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const result = await triggerSOSAlert(req.userId, {
      latitude,
      longitude,
      address,
      trackingLink,
      mapsUrl,
    });

    if (result.success) {
      res.status(200).json({
        message: 'SOS alert triggered successfully',
        sosEventId: result.sosEventId,
        contactsNotified: result.contactsNotified,
      });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Trigger SOS error:', error.message);
    res.status(500).json({ error: 'Failed to trigger SOS alert' });
  }
};

export const triggerEmergencySOS = async (req, res) => {
  try {
    const { latitude, longitude, address, accuracy = null } = req.body;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Location coordinates required' });
    }

    const trackingLink = createTrackingLinkForUser(req, req.userId);
    const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const contacts = await Contact.find({ userId: req.userId, canReceiveAlerts: true })
      .sort({ priority: -1 })
      .limit(5)
      .select('_id');

    const trustedContactIds = contacts.map((contact) => contact._id);

    // Persist latest coordinate and enable active sharing for live tracking.
    await updateUserLocation(req.userId, latitude, longitude, accuracy);
    await startLocationSharing(req.userId, trustedContactIds);

    const sosResult = await triggerSOSAlert(
      req.userId,
      { latitude, longitude, address, trackingLink, mapsUrl },
      'manual'
    );

    const emergencyNumbers = [
      process.env.DEFAULT_EMERGENCY_PHONE,
      process.env.POLICE_EMERGENCY_PHONE,
    ].filter((phone, index, arr) => phone && arr.indexOf(phone) === index);

    const emergencyAlerts = [];

    for (const emergencyPhone of emergencyNumbers) {
      const user = await User.findById(req.userId).select('name phone');
      const policeMessage = [
        '🚨 EMERGENCY SOS ALERT',
        `User: ${user?.name || 'Unknown'}`,
        `User Phone: ${user?.phone || 'N/A'}`,
        `Location: ${address || `${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}`}`,
        trackingLink ? `Live Tracking: ${trackingLink}` : null,
        `Open Map: ${mapsUrl}`,
        `Time: ${new Date().toLocaleString()}`,
      ].filter(Boolean).join('\n');

      const policeResult = await sendSMSAlert(emergencyPhone, policeMessage);
      emergencyAlerts.push({
        phone: emergencyPhone,
        success: policeResult.success,
      });
    }

    const policeNotified = emergencyAlerts.some((alert) => alert.success);

    if (!sosResult.success && !policeNotified) {
      return res.status(400).json({ error: sosResult.error || 'Emergency notification failed' });
    }

    res.status(200).json({
      message: 'Emergency SOS triggered. Family and police notifications initiated.',
      sosEventId: sosResult.sosEventId || null,
      familyContactsNotified: sosResult.contactsNotified || 0,
      policeNotified,
      emergencyNumbersNotified: emergencyAlerts.length,
      liveLocationShared: true,
    });
  } catch (error) {
    console.error('Trigger emergency SOS error:', error.message);
    res.status(500).json({ error: 'Failed to trigger emergency SOS' });
  }
};

export const getSOSHistory = async (req, res) => {
  try {
    const { limit = 10, skip = 0 } = req.query;

    const sosEvents = await SOSEvent.find({ userId: req.userId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('userId', 'name email phone');

    const total = await SOSEvent.countDocuments({ userId: req.userId });

    res.status(200).json({
      sosEvents,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
    });
  } catch (error) {
    console.error('Get SOS history error:', error.message);
    res.status(500).json({ error: 'Failed to fetch SOS history' });
  }
};

export const getSOSEventDetails = async (req, res) => {
  try {
    const { sosEventId } = req.params;

    const sosEvent = await SOSEvent.findById(sosEventId).populate('userId');
    if (!sosEvent) {
      return res.status(404).json({ error: 'SOS event not found' });
    }

    // Check authorization
    if (sosEvent.userId._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.status(200).json(sosEvent);
  } catch (error) {
    console.error('Get SOS event details error:', error.message);
    res.status(500).json({ error: 'Failed to fetch SOS event' });
  }
};

export const acknowledgeSOSAlertController = async (req, res) => {
  try {
    const { sosEventId } = req.params;

    const result = await acknowledgeSOSAlert(sosEventId, req.userId);
    if (result.success) {
      res.status(200).json({ message: 'SOS alert acknowledged' });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Acknowledge SOS error:', error.message);
    res.status(500).json({ error: 'Failed to acknowledge SOS alert' });
  }
};

export const cancelSOS = async (req, res) => {
  try {
    const { sosEventId } = req.params;

    const result = await cancelSOSAlert(sosEventId, req.userId);
    if (result.success) {
      res.status(200).json({ message: 'SOS alert resolved' });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Cancel SOS error:', error.message);
    res.status(500).json({ error: 'Failed to cancel SOS alert' });
  }
};
