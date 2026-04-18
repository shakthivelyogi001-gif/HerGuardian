import { updateUserLocation, getLocationHistory, startLocationSharing, stopLocationSharing } from '../services/locationService.js';
import LocationHistory from '../models/LocationHistory.js';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import { validateLocationUpdate, validateIncidentReport } from '../utils/validators.js';
import { sendLiveLocationUpdatesWithCooldown } from '../services/twilioService.js';
import { getAreaNameFromCoordinates } from '../services/geocodingService.js';
import { createLiveTrackingToken, verifyLiveTrackingToken } from '../services/trackingLinkService.js';

const MIN_TRACKING_ACCESS_MS = 60 * 60 * 1000;
const TRACKING_REFRESH_MS = 15000;

const isShareableBaseUrl = (urlString) => {
  try {
    const parsed = new URL(urlString);
    const host = parsed.hostname.toLowerCase();
    return !['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(host);
  } catch {
    return false;
  }
};

const getPublicBaseUrl = (req) => {
  const explicitBase = process.env.PUBLIC_API_BASE_URL || process.env.API_PUBLIC_BASE_URL;
  if (explicitBase) {
    return explicitBase;
  }

  const requestBase = `${req.protocol}://${req.get('host')}`;
  return requestBase;
};

const createTrackingLinkForUser = (req, userId, minAccessMs = MIN_TRACKING_ACCESS_MS) => {
  const baseUrl = getPublicBaseUrl(req);
  const token = createLiveTrackingToken({ userId, minAccessMs });
  return `${baseUrl}/api/location/track/${token}`;
};

const getLatestActiveLocation = async (userId) => {
  const locationHistory = await LocationHistory.findOne({
    userId,
    isActive: true,
  }).sort({ createdAt: -1 });

  if (!locationHistory || locationHistory.coordinates.length === 0) {
    return null;
  }

  return locationHistory.coordinates[locationHistory.coordinates.length - 1];
};

export const updateLocation = async (req, res) => {
  try {
    const { error, value } = validateLocationUpdate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { latitude, longitude, accuracy } = value;
    const trackingLink = createTrackingLinkForUser(req, req.userId, MIN_TRACKING_ACCESS_MS);
    const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const result = await updateUserLocation(req.userId, latitude, longitude, accuracy);
    if (result.success) {
      // Also send periodic live-location SMS updates to configured emergency numbers.
      const recipientPhones = [
        process.env.DEFAULT_EMERGENCY_PHONE,
      ].filter(Boolean);

      const areaName = await getAreaNameFromCoordinates(latitude, longitude);

      let liveLocationSms = { sent: 0, skipped: 0 };
      if (recipientPhones.length > 0) {
        try {
          const user = await User.findById(req.userId).select('name phone');
          liveLocationSms = await sendLiveLocationUpdatesWithCooldown({
            userId: req.userId,
            userData: {
              name: user?.name || 'User',
              phone: user?.phone || null,
            },
            location: { latitude, longitude, address: areaName, trackingLink, mapsUrl },
            recipientPhones,
            cooldownMs: 3 * 60 * 1000,
          });
        } catch (smsError) {
          console.error('Live location SMS error:', smsError.message);
        }
      }

      res.status(200).json({
        message: 'Location updated',
        locationHistoryId: result.locationHistoryId,
        areaName,
        trackingLink,
        mapsUrl,
        trackingLinkShareable: Boolean(trackingLink),
        liveLocationSms,
      });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Update location error:', error.message);
    res.status(500).json({ error: 'Failed to update location' });
  }
};

export const getLiveLocation = async (req, res) => {
  try {
    const { userId } = req.params;

    const latestCoord = await getLatestActiveLocation(userId);
    if (!latestCoord) {
      return res.status(404).json({ error: 'No active location sharing' });
    }

    res.status(200).json({
      userId,
      latitude: latestCoord.latitude,
      longitude: latestCoord.longitude,
      timestamp: latestCoord.timestamp,
      accuracy: latestCoord.accuracy,
    });
  } catch (error) {
    console.error('Get live location error:', error.message);
    res.status(500).json({ error: 'Failed to fetch live location' });
  }
};

export const getMyTrackingLink = async (req, res) => {
  try {
    const baseUrl = getPublicBaseUrl(req);
    const trackingLink = createTrackingLinkForUser(req, req.userId, MIN_TRACKING_ACCESS_MS);
    const expiresAt = new Date(Date.now() + MIN_TRACKING_ACCESS_MS).toISOString();

    res.status(200).json({
      trackingLink,
      expiresAt,
      refreshMs: TRACKING_REFRESH_MS,
      isPubliclyShareable: isShareableBaseUrl(baseUrl),
      warning: isShareableBaseUrl(baseUrl)
        ? null
        : 'Current tracking link host is localhost. Set PUBLIC_API_BASE_URL to a public HTTPS URL for relatives/police access.',
    });
  } catch (error) {
    console.error('Get tracking link error:', error.message);
    res.status(500).json({ error: 'Failed to generate tracking link' });
  }
};

export const getPublicLiveTrackingData = async (req, res) => {
  try {
    const { token } = req.params;
    let decoded;

    try {
      decoded = verifyLiveTrackingToken(token);
    } catch (tokenError) {
      return res.status(401).json({ error: 'Tracking link is invalid or expired' });
    }

    const latestCoord = await getLatestActiveLocation(decoded.userId);
    if (!latestCoord) {
      return res.status(404).json({ error: 'No active location sharing for this user' });
    }

    const areaName = await getAreaNameFromCoordinates(latestCoord.latitude, latestCoord.longitude);

    res.status(200).json({
      userId: decoded.userId,
      latitude: latestCoord.latitude,
      longitude: latestCoord.longitude,
      accuracy: latestCoord.accuracy,
      timestamp: latestCoord.timestamp,
      areaName,
      mapsUrl: `https://www.google.com/maps?q=${latestCoord.latitude},${latestCoord.longitude}`,
      refreshMs: TRACKING_REFRESH_MS,
      expiresAt: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
    });
  } catch (error) {
    console.error('Get public live tracking data error:', error.message);
    res.status(500).json({ error: 'Failed to fetch tracked live location' });
  }
};

export const getPublicLiveTrackingPage = async (req, res) => {
  const { token } = req.params;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Live Location Tracking</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f6f8fb; color: #1f2937; }
      .card { max-width: 700px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 8px 20px rgba(0,0,0,.08); }
      h1 { margin-top: 0; font-size: 24px; }
      .row { margin: 10px 0; }
      .label { font-weight: 700; }
      a { color: #0a66c2; }
      .status { margin-top: 12px; color: #374151; }
      .error { color: #b91c1c; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Live Location Tracking</h1>
      <div class="row"><span class="label">Area:</span> <span id="area">Loading...</span></div>
      <div class="row"><span class="label">Coordinates:</span> <span id="coords">Loading...</span></div>
      <div class="row"><span class="label">Last Updated:</span> <span id="time">Loading...</span></div>
      <div class="row"><span class="label">Link Expires:</span> <span id="expires">Loading...</span></div>
      <div class="row"><a id="maps" href="#" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></div>
      <div id="status" class="status">Refreshing every ${Math.floor(TRACKING_REFRESH_MS / 1000)} seconds.</div>
    </div>

    <script>
      const token = ${JSON.stringify(token)};
      const endpoint = '/api/location/track/' + encodeURIComponent(token) + '/data';

      const areaEl = document.getElementById('area');
      const coordsEl = document.getElementById('coords');
      const timeEl = document.getElementById('time');
      const expiresEl = document.getElementById('expires');
      const mapsEl = document.getElementById('maps');
      const statusEl = document.getElementById('status');

      const refresh = async () => {
        try {
          const res = await fetch(endpoint, { cache: 'no-store' });
          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.error || 'Unable to load location data');
          }

          areaEl.textContent = data.areaName || 'Area unavailable';
          coordsEl.textContent = data.latitude + ', ' + data.longitude;
          timeEl.textContent = new Date(data.timestamp).toLocaleString();
          expiresEl.textContent = data.expiresAt ? new Date(data.expiresAt).toLocaleString() : 'Unknown';
          mapsEl.href = data.mapsUrl;
          statusEl.className = 'status';
          statusEl.textContent = 'Tracking active. Next refresh in ' + (${TRACKING_REFRESH_MS} / 1000) + ' seconds.';
        } catch (error) {
          statusEl.className = 'status error';
          statusEl.textContent = error.message;
        }
      };

      refresh();
      setInterval(refresh, ${TRACKING_REFRESH_MS});
    </script>
  </body>
</html>`;

  res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(html);
};

export const getLocationHistoryController = async (req, res) => {
  try {
    const { hoursBack = 24 } = req.query;

    const history = await getLocationHistory(req.userId, parseInt(hoursBack));
    res.status(200).json({ locationHistory: history });
  } catch (error) {
    console.error('Get location history error:', error.message);
    res.status(500).json({ error: 'Failed to fetch location history' });
  }
};

export const startLocationSharingController = async (req, res) => {
  try {
    const { trustedContactIds = [] } = req.body;

    const result = await startLocationSharing(req.userId, trustedContactIds);
    if (result.success) {
      res.status(200).json({ message: 'Location sharing started', locationHistoryId: result.locationHistoryId });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Start location sharing error:', error.message);
    res.status(500).json({ error: 'Failed to start location sharing' });
  }
};

export const stopLocationSharingController = async (req, res) => {
  try {
    const result = await stopLocationSharing(req.userId);
    if (result.success) {
      res.status(200).json({ message: 'Location sharing stopped' });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Stop location sharing error:', error.message);
    res.status(500).json({ error: 'Failed to stop location sharing' });
  }
};

export const reportIncident = async (req, res) => {
  try {
    const { error, value } = validateIncidentReport(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { latitude, longitude, category, description } = value;

    const incident = new Incident({
      reportedBy: req.userId,
      location: {
        latitude,
        longitude,
      },
      category,
      description,
      isAnonymous: true,
    });

    await incident.save();

    res.status(201).json({
      message: 'Incident reported successfully',
      incidentId: incident._id,
    });
  } catch (error) {
    console.error('Report incident error:', error.message);
    res.status(500).json({ error: 'Failed to report incident' });
  }
};

export const getHeatmap = async (req, res) => {
  try {
    const { minLat = -90, maxLat = 90, minLng = -180, maxLng = 180 } = req.query;

    const incidents = await Incident.find({
      'location.latitude': { $gte: minLat, $lte: maxLat },
      'location.longitude': { $gte: minLng, $lte: maxLng },
      verified: true,
    }).select('location category numberOfReports createdAt');

    res.status(200).json({
      incidents,
      count: incidents.length,
    });
  } catch (error) {
    console.error('Get heatmap error:', error.message);
    res.status(500).json({ error: 'Failed to fetch heatmap data' });
  }
};
