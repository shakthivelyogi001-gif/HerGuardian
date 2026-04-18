import twilio from 'twilio';

// In-memory cooldown tracker: key = `${userId}:${phone}`
const lastLiveLocationSmsAt = new Map();

const getTwilioClient = () => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error('Twilio credentials are not configured');
  }

  return twilio(accountSid, authToken);
};

export const sendSMSAlert = async (recipientPhone, message) => {
  try {
    const client = getTwilioClient();
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: recipientPhone,
    });
    console.log(`✓ SMS sent successfully: ${result.sid}`);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error(`✗ SMS sending failed: ${error.message}`);
    return { success: false, error: error.message };
  }
};

export const sendSOSAlert = async (userData, location, notifiedContacts) => {
  const locationLine = location.address || `${location.latitude}, ${location.longitude}`;
  const trackingLine = location.trackingLink ? `Live Tracking: ${location.trackingLink}` : null;
  const mapsLine = location.mapsUrl ? `Open Map: ${location.mapsUrl}` : null;
  const message = [
    `🚨 SOS ALERT from ${userData.name}!`,
    `Location: ${locationLine}`,
    trackingLine,
    mapsLine,
    `Time: ${new Date().toLocaleString()}`,
    'Please ensure their safety immediately.',
  ].filter(Boolean).join('\n');

  const smsPromises = notifiedContacts.map((contact) =>
    sendSMSAlert(contact.phone, message)
  );

  const results = await Promise.all(smsPromises);
  return results;
};

export const sendLocationUpdate = async (recipientPhone, userData, location) => {
  const place = location.address
    ? `Area: ${location.address}`
    : `Lat: ${location.latitude}, Lng: ${location.longitude}`;
  const trackingLinkLine = location.trackingLink
    ? `Live Tracking (1 hour): ${location.trackingLink}`
    : null;
  const mapsLine = location.mapsUrl
    ? `Open Map: ${location.mapsUrl}`
    : `Open Map: https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
  const message = [
    `📍 Location Update from ${userData.name}`,
    place,
    `Coordinates: ${location.latitude}, ${location.longitude}`,
    trackingLinkLine,
    mapsLine,
    `Time: ${new Date().toLocaleString()}`,
  ].filter(Boolean).join('\n');
  return await sendSMSAlert(recipientPhone, message);
};

export const sendLiveLocationUpdatesWithCooldown = async ({
  userId,
  userData,
  location,
  recipientPhones = [],
  cooldownMs = 3 * 60 * 1000,
}) => {
  const now = Date.now();

  const uniqueRecipients = [...new Set(recipientPhones.filter(Boolean))];
  if (uniqueRecipients.length === 0) {
    return { sent: 0, skipped: 0, results: [] };
  }

  const tasks = uniqueRecipients.map(async (phone) => {
    const key = `${userId}:${phone}`;
    const lastSentAt = lastLiveLocationSmsAt.get(key) || 0;

    if (now - lastSentAt < cooldownMs) {
      return { phone, success: false, skipped: true, reason: 'cooldown' };
    }

    const result = await sendLocationUpdate(phone, userData, location);
    if (result.success) {
      lastLiveLocationSmsAt.set(key, now);
    }

    return { phone, ...result, skipped: false };
  });

  const results = await Promise.all(tasks);
  const sent = results.filter((r) => r.success).length;
  const skipped = results.filter((r) => r.skipped).length;

  return { sent, skipped, results };
};
