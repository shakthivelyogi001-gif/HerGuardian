import jwt from 'jsonwebtoken';

const MIN_LIVE_TRACKING_MS = 60 * 60 * 1000;

const getTrackingSecret = () => {
  return process.env.LIVE_TRACKING_JWT_SECRET || process.env.JWT_SECRET;
};

export const createLiveTrackingToken = ({ userId, minAccessMs = MIN_LIVE_TRACKING_MS }) => {
  if (!userId) {
    throw new Error('userId is required for live tracking token');
  }

  const secret = getTrackingSecret();
  if (!secret) {
    throw new Error('JWT secret is not configured for live tracking links');
  }

  const accessMs = Math.max(Number(minAccessMs) || MIN_LIVE_TRACKING_MS, MIN_LIVE_TRACKING_MS);
  const expiresInSeconds = Math.ceil(accessMs / 1000);

  return jwt.sign(
    {
      userId,
      purpose: 'live_tracking',
    },
    secret,
    { expiresIn: expiresInSeconds }
  );
};

export const verifyLiveTrackingToken = (token) => {
  const secret = getTrackingSecret();
  if (!secret) {
    throw new Error('JWT secret is not configured for live tracking links');
  }

  const decoded = jwt.verify(token, secret);

  if (decoded?.purpose !== 'live_tracking' || !decoded?.userId) {
    throw new Error('Invalid live tracking token');
  }

  return decoded;
};
