import LocationHistory from '../models/LocationHistory.js';
import { encryptLocation, decryptLocation } from '../utils/encryption.js';

export const updateUserLocation = async (userId, latitude, longitude, accuracy = null) => {
  try {
    // Find or create location history for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let locationHistory = await LocationHistory.findOne({
      userId,
      createdAt: { $gte: today },
    });

    if (!locationHistory) {
      locationHistory = new LocationHistory({
        userId,
        coordinates: [],
        startTime: new Date(),
      });
    }

    // Add new coordinate
    const encryptedData = encryptLocation(latitude, longitude);
    locationHistory.coordinates.push({
      latitude,
      longitude,
      timestamp: new Date(),
      accuracy,
      encryptedData,
    });

    // Keep only last 24 hours of data
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    locationHistory.coordinates = locationHistory.coordinates.filter(
      (coord) => coord.timestamp > oneDayAgo
    );

    await locationHistory.save();
    return { success: true, locationHistoryId: locationHistory._id };
  } catch (error) {
    console.error('Update location error:', error.message);
    return { success: false, error: error.message };
  }
};

export const getLocationHistory = async (userId, hoursBack = 24) => {
  try {
    const now = new Date();
    const startTime = new Date(now - hoursBack * 60 * 60 * 1000);

    const locationHistory = await LocationHistory.find({
      userId,
      'coordinates.timestamp': { $gte: startTime },
    });

    // Decrypt coordinates if needed
    const decryptedHistory = locationHistory.map((history) => ({
      ...history.toObject(),
      coordinates: history.coordinates.map((coord) => ({
        ...coord,
        // Decrypt if encrypted flag is true
        decrypted: decryptLocation(coord.encryptedData),
      })),
    }));

    return decryptedHistory;
  } catch (error) {
    console.error('Get location history error:', error.message);
    return [];
  }
};

export const startLocationSharing = async (userId, trustedContactIds = []) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let locationHistory = await LocationHistory.findOne({
      userId,
      createdAt: { $gte: today },
    });

    if (!locationHistory) {
      locationHistory = new LocationHistory({
        userId,
        coordinates: [],
        trustedContacts: trustedContactIds,
        startTime: new Date(),
      });
    } else {
      locationHistory.trustedContacts = trustedContactIds;
    }

    locationHistory.isActive = true;
    await locationHistory.save();

    return { success: true, locationHistoryId: locationHistory._id };
  } catch (error) {
    console.error('Start location sharing error:', error.message);
    return { success: false, error: error.message };
  }
};

export const stopLocationSharing = async (userId) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const locationHistory = await LocationHistory.findOne({
      userId,
      createdAt: { $gte: today },
    });

    if (locationHistory) {
      locationHistory.isActive = false;
      locationHistory.endTime = new Date();
      await locationHistory.save();
    }

    return { success: true };
  } catch (error) {
    console.error('Stop location sharing error:', error.message);
    return { success: false, error: error.message };
  }
};
