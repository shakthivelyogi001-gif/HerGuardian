import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControlLabel,
  InputAdornment,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { dashboardApi } from '../services/apiService';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const RecenterMap = ({ center, enabled }) => {
  const map = useMap();

  useEffect(() => {
    if (!enabled || !center || center.length !== 2) return;
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, enabled, map]);

  return null;
};

const LocationMapPage = () => {
  const INDIA_CENTER = [22.9734, 78.6569];
  const INDIA_BOUNDS = [
    [6.0, 68.0],
    [37.5, 97.5],
  ];
  const MAP_POLL_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes
  const TRACKING_PUSH_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  }, []);

  const [trackedUserId, setTrackedUserId] = useState(currentUser?._id || '');
  const [liveLocation, setLiveLocation] = useState(null);
  const [sosEvents, setSosEvents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [routePath, setRoutePath] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [autoCenter, setAutoCenter] = useState(true);
  const [isEmergencyLoading, setIsEmergencyLoading] = useState(false);
  const [trackingLink, setTrackingLink] = useState('');
  const [trackingLinkExpiresAt, setTrackingLinkExpiresAt] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [lastRefreshAt, setLastRefreshAt] = useState(null);
  const [error, setError] = useState('');
  const watchIdRef = useRef(null);
  const lastTrackingPushRef = useRef(0);

  const center = useMemo(() => {
    if (liveLocation?.latitude && liveLocation?.longitude) {
      return [Number(liveLocation.latitude), Number(liveLocation.longitude)];
    }
    return INDIA_CENTER;
  }, [liveLocation]);

  const fetchMapData = useCallback(async () => {
    setError('');
    const requests = [
      dashboardApi.getSOSEvents(25),
      dashboardApi.getIncidents({ minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 }),
    ];

    if (trackedUserId) {
      requests.unshift(dashboardApi.getLiveLocationByUserId(trackedUserId));
      if (trackedUserId === currentUser?._id) {
        requests.push(dashboardApi.getLocationHistory(24));
      }
    }

    if (trackedUserId === currentUser?._id) {
      requests.push(dashboardApi.getMyTrackingLink());
    }

    const results = await Promise.allSettled(requests);

    let offset = 0;
    if (trackedUserId) {
      const liveResult = results[0];
      offset = 1;
      if (liveResult.status === 'fulfilled') {
        setLiveLocation(liveResult.value.data);
      } else {
        setLiveLocation(null);
      }
    }

    const sosResult = results[offset];
    if (sosResult?.status === 'fulfilled') {
      setSosEvents(sosResult.value.data.sosEvents || []);
    }

    const incidentResult = results[offset + 1];
    if (incidentResult?.status === 'fulfilled') {
      setIncidents(incidentResult.value.data.incidents || []);
    }

    const historyResult = results[offset + 2];
    if (historyResult?.status === 'fulfilled') {
      const locationHistory = historyResult.value.data.locationHistory || [];
      const points = locationHistory
        .flatMap((item) => item.coordinates || [])
        .map((coord) => {
          const lat = coord?.decrypted?.latitude ?? coord?.latitude;
          const lng = coord?.decrypted?.longitude ?? coord?.longitude;
          return {
            lat: Number(lat),
            lng: Number(lng),
            timestamp: coord?.timestamp,
          };
        })
        .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
        .sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0));
      setRoutePath(points);
    } else {
      setRoutePath([]);
    }

    const trackingResult = trackedUserId === currentUser?._id ? results[results.length - 1] : null;
    if (trackingResult?.status === 'fulfilled') {
      setTrackingLink(trackingResult.value.data.trackingLink || '');
      setTrackingLinkExpiresAt(trackingResult.value.data.expiresAt || '');
    } else if (trackedUserId === currentUser?._id) {
      setTrackingLink('');
      setTrackingLinkExpiresAt('');
    }

    if (results.some((r) => r.status === 'rejected')) {
      setError('Some live map data could not be loaded.');
    }

    setLastRefreshAt(new Date());
  }, [trackedUserId, currentUser?._id]);

  const handleCopyTrackingLink = useCallback(async () => {
    if (!trackingLink) {
      setError('No tracking link available yet. Refresh first.');
      return;
    }

    try {
      await navigator.clipboard.writeText(trackingLink);
      setCopyStatus('Tracking link copied');
      setTimeout(() => setCopyStatus(''), 2500);
    } catch {
      setError('Unable to copy tracking link in this browser.');
    }
  }, [trackingLink]);

  const handleShareTrackingLink = useCallback(async () => {
    if (!trackingLink) {
      setError('No tracking link available yet. Refresh first.');
      return;
    }

    const shareText = `Live location tracking link (valid for at least 1 hour): ${trackingLink}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Live Location Tracking',
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopyStatus('Share text copied');
        setTimeout(() => setCopyStatus(''), 2500);
      }
    } catch {
      setError('Unable to share tracking link.');
    }
  }, [trackingLink]);

  const stopLiveTracking = useCallback(async () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);

    if (trackedUserId === currentUser?._id) {
      try {
        await dashboardApi.stopLocationSharing();
      } catch {
        // Ignore backend stop failures for local UX stop.
      }
    }
  }, [trackedUserId, currentUser?._id]);

  const startLiveTracking = useCallback(async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }

    if (!trackedUserId || trackedUserId !== currentUser?._id) {
      setError('Set Tracked User ID to your own account ID to start live tracking.');
      return;
    }

    setError('');

    try {
      await dashboardApi.startLocationSharing([]);
    } catch {
      // Continue; live marker can still update from browser GPS.
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const now = Date.now();
        if (now - lastTrackingPushRef.current < TRACKING_PUSH_INTERVAL_MS) {
          return;
        }
        lastTrackingPushRef.current = now;

        const latitude = Number(position.coords.latitude);
        const longitude = Number(position.coords.longitude);
        const accuracy = Number(position.coords.accuracy || 0);
        const timestamp = new Date().toISOString();

        setLiveLocation({ latitude, longitude, accuracy, timestamp });
        setRoutePath((prev) => {
          const next = [...prev, { lat: latitude, lng: longitude, timestamp }];
          return next.slice(-1000);
        });
        setLastRefreshAt(new Date());

        try {
          await dashboardApi.updateLocation(latitude, longitude, accuracy);
        } catch {
          // Keep UI live even if server update intermittently fails.
        }
      },
      (geoError) => {
        setError(`Live tracking error: ${geoError.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: TRACKING_PUSH_INTERVAL_MS,
      }
    );

    watchIdRef.current = watchId;
    setIsTracking(true);
  }, [trackedUserId, currentUser?._id]);

  const triggerEmergency = useCallback(async () => {
    setError('');
    setIsEmergencyLoading(true);

    const sendEmergency = async (latitude, longitude, accuracy = null) => {
      const response = await dashboardApi.triggerEmergencySOS({
        latitude,
        longitude,
        accuracy,
        address: 'Live tracked location',
      });

      setLiveLocation({
        latitude,
        longitude,
        accuracy,
        timestamp: new Date().toISOString(),
      });

      setLastRefreshAt(new Date());
      alert(
        `Emergency sent. Family notified: ${response.data.familyContactsNotified || 0}, Police notified: ${response.data.policeNotified ? 'Yes' : 'No'}`
      );
    };

    try {
      if (liveLocation?.latitude && liveLocation?.longitude) {
        await sendEmergency(Number(liveLocation.latitude), Number(liveLocation.longitude), liveLocation.accuracy || null);
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              await sendEmergency(
                Number(position.coords.latitude),
                Number(position.coords.longitude),
                Number(position.coords.accuracy || 0)
              );
            } catch (requestError) {
              setError(requestError.response?.data?.error || 'Failed to trigger emergency SOS.');
            } finally {
              setIsEmergencyLoading(false);
            }
          },
          (geoError) => {
            setError(`Location access failed: ${geoError.message}`);
            setIsEmergencyLoading(false);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 2000 }
        );
        return;
      } else {
        setError('Browser geolocation is not available.');
      }
    } catch (errorResponse) {
      setError(errorResponse.response?.data?.error || 'Failed to trigger emergency SOS.');
    }

    setIsEmergencyLoading(false);
  }, [liveLocation]);

  useEffect(() => {
    fetchMapData();
    const timer = setInterval(fetchMapData, MAP_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchMapData, MAP_POLL_INTERVAL_MS]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
        📍 Live Location Map
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          label="Tracked User ID"
          value={trackedUserId}
          onChange={(e) => setTrackedUserId(e.target.value)}
          placeholder="Enter user id for live location"
        />
        <Button variant="contained" onClick={fetchMapData} sx={{ backgroundColor: '#FF4757', minWidth: 160 }}>
          Refresh Now
        </Button>
        {isTracking ? (
          <Button variant="outlined" color="error" onClick={stopLiveTracking} sx={{ minWidth: 190 }}>
            Stop Live Tracking
          </Button>
        ) : (
          <Button variant="outlined" color="success" onClick={startLiveTracking} sx={{ minWidth: 190 }}>
            Start Live Tracking
          </Button>
        )}
        <Button
          variant="contained"
          color="error"
          onClick={triggerEmergency}
          disabled={isEmergencyLoading}
          sx={{ minWidth: 240, fontWeight: 700 }}
        >
          {isEmergencyLoading ? 'Sending SOS...' : 'Emergency SOS: Police + Family'}
        </Button>
      </Stack>

      {trackedUserId === currentUser?._id && (
        <Stack spacing={1} sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="Live Tracking Link"
            value={trackingLink}
            placeholder="Refresh to generate your 1-hour live link"
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <Button onClick={handleCopyTrackingLink} size="small" sx={{ mr: 1 }}>
                    Copy
                  </Button>
                  <Button onClick={handleShareTrackingLink} size="small">
                    Share
                  </Button>
                </InputAdornment>
              ),
            }}
          />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
            <Chip label={trackingLink ? 'Tracking link ready' : 'No tracking link yet'} color={trackingLink ? 'success' : 'default'} variant="outlined" />
            <Chip label={trackingLinkExpiresAt ? `Expires: ${new Date(trackingLinkExpiresAt).toLocaleString()}` : 'Expires: 1 hour minimum'} variant="outlined" />
            {copyStatus && <Chip label={copyStatus} color="primary" />}
          </Stack>
        </Stack>
      )}

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <Chip label={`User ID: ${trackedUserId || 'Not set'}`} variant="outlined" />
        <Chip label={`Live: ${liveLocation ? 'Online' : 'Unavailable'}`} color={liveLocation ? 'success' : 'default'} />
        <Chip label={`Tracking: ${isTracking ? 'ON' : 'OFF'}`} color={isTracking ? 'success' : 'default'} variant="outlined" />
        <Chip label={`SOS Markers: ${sosEvents.length}`} color="error" variant="outlined" />
        <Chip label={`Incidents: ${incidents.length}`} color="warning" variant="outlined" />
        <Chip label={`Route Points: ${routePath.length}`} color="info" variant="outlined" />
        <Chip label="Refresh: 3 min" color="primary" variant="outlined" />
        <Chip label={`Updated: ${lastRefreshAt ? lastRefreshAt.toLocaleTimeString() : 'Never'}`} variant="outlined" />
      </Stack>

      <FormControlLabel
        sx={{ mb: 1 }}
        control={<Switch checked={autoCenter} onChange={(e) => setAutoCenter(e.target.checked)} />}
        label="Auto-center on live location"
      />

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!liveLocation && (
        <Alert severity="info" sx={{ mb: 2 }}>
          No active live location for this user ID yet. Start location sharing from the mobile app or track a different user ID.
        </Alert>
      )}

      <Box
        sx={{
          height: '600px',
          borderRadius: 2,
          overflow: 'hidden',
          border: '1px solid #ddd',
        }}
      >
        <MapContainer
          center={center}
          zoom={liveLocation ? 14 : 5}
          minZoom={4}
          maxZoom={18}
          maxBounds={INDIA_BOUNDS}
          maxBoundsViscosity={0.85}
          style={{ width: '100%', height: '100%' }}
        >
          <RecenterMap center={center} enabled={autoCenter} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {routePath.length > 1 && (
            <Polyline
              positions={routePath.map((p) => [p.lat, p.lng])}
              pathOptions={{ color: '#1E88E5', opacity: 0.95, weight: 4 }}
            />
          )}

          {liveLocation && (
            <Marker position={[Number(liveLocation.latitude), Number(liveLocation.longitude)]}>
              <Popup>
                <strong>Live User</strong>
                <br />
                {trackedUserId || 'Current User'}
                <br />
                Updated: {new Date(liveLocation.timestamp).toLocaleString()}
              </Popup>
            </Marker>
          )}

          {sosEvents
            .filter((event) => event?.location?.latitude && event?.location?.longitude)
            .map((event) => (
              <CircleMarker
                key={`sos-${event._id}`}
                center={[Number(event.location.latitude), Number(event.location.longitude)]}
                radius={7}
                pathOptions={{ color: '#FFFFFF', fillColor: '#FF4757', fillOpacity: 0.95, weight: 1 }}
              >
                <Popup>
                  <strong>SOS: {event.status}</strong>
                  <br />
                  {event.userId?.name || 'User'}
                  <br />
                  {new Date(event.timestamp).toLocaleString()}
                </Popup>
              </CircleMarker>
            ))}

          {incidents
            .filter((incident) => incident?.location?.latitude && incident?.location?.longitude)
            .map((incident) => (
              <CircleMarker
                key={`incident-${incident._id}`}
                center={[Number(incident.location.latitude), Number(incident.location.longitude)]}
                radius={Math.min(24, 6 + Number(incident.numberOfReports || 1) * 2)}
                pathOptions={{
                  color: '#FFFFFF',
                  fillColor: '#FF9800',
                  fillOpacity: 0.35,
                  weight: 1,
                }}
              >
                <Popup>
                  <strong>Incident: {incident.category}</strong>
                  <br />
                  Reports: {incident.numberOfReports || 1}
                </Popup>
              </CircleMarker>
            ))}
        </MapContainer>
      </Box>
    </Box>
  );
};

export default LocationMapPage;
