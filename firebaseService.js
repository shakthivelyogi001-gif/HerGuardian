import admin from 'firebase-admin';

export const sendPushNotification = async (deviceToken, title, body, data = {}) => {
  try {
    const message = {
      notification: {
        title,
        body,
      },
      data,
      token: deviceToken,
    };

    const response = await admin.messaging().send(message);
    console.log(`✓ Push notification sent: ${response}`);
    return { success: true, messageId: response };
  } catch (error) {
    console.error(`✗ Push notification failed: ${error.message}`);
    return { success: false, error: error.message };
  }
};

export const sendMulticastNotification = async (deviceTokens, title, body, data = {}) => {
  try {
    const message = {
      notification: {
        title,
        body,
      },
      data,
    };

    const response = await admin.messaging().sendMulticast({
      ...message,
      tokens: deviceTokens,
    });

    console.log(`✓ Multicast notifications sent: ${response.successCount} successful`);
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error) {
    console.error(`✗ Multicast notification failed: ${error.message}`);
    return { success: false, error: error.message };
  }
};

export const sendSOSPushAlert = async (deviceTokens, userData, location) => {
  const title = '🚨 Emergency Alert!';
  const body = `${userData.name} has triggered an SOS alert at ${new Date().toLocaleTimeString()}`;
  const data = {
    type: 'sos_alert',
    userId: userData._id.toString(),
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
  };

  return await sendMulticastNotification(deviceTokens, title, body, data);
};

export const sendLocationUpdateNotification = async (deviceTokens, userData, location) => {
  const title = '📍 Location Update';
  const body = `${userData.name} has shared their location`;
  const data = {
    type: 'location_update',
    userId: userData._id.toString(),
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
  };

  return await sendMulticastNotification(deviceTokens, title, body, data);
};
