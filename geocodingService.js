import axios from 'axios';

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/reverse';
const CACHE_TTL_MS = 5 * 60 * 1000;
const areaCache = new Map();

const toCacheKey = (latitude, longitude) => {
  const lat = Number(latitude).toFixed(4);
  const lng = Number(longitude).toFixed(4);
  return `${lat},${lng}`;
};

const pickAreaName = (data) => {
  const address = data?.address || {};
  return (
    address.suburb ||
    address.neighbourhood ||
    address.city_district ||
    address.city ||
    address.town ||
    address.village ||
    address.county ||
    data?.display_name ||
    null
  );
};

export const getAreaNameFromCoordinates = async (latitude, longitude) => {
  if (latitude === undefined || longitude === undefined) {
    return null;
  }

  const key = toCacheKey(latitude, longitude);
  const now = Date.now();
  const cached = areaCache.get(key);

  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.areaName;
  }

  try {
    const response = await axios.get(NOMINATIM_BASE_URL, {
      params: {
        lat: latitude,
        lon: longitude,
        format: 'jsonv2',
        addressdetails: 1,
      },
      headers: {
        'User-Agent': 'women-safety-app/1.0 (live-location-service)',
      },
      timeout: 7000,
    });

    const areaName = pickAreaName(response.data);
    areaCache.set(key, { areaName, ts: now });
    return areaName;
  } catch (error) {
    console.error('Reverse geocoding error:', error.message);
    return null;
  }
};
