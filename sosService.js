import User from '../models/User.js';
import Contact from '../models/Contact.js';
import SOSEvent from '../models/SOSEvent.js';
import { sendSMSAlert, sendSOSAlert } from './twilioService.js';
import { sendSOSPushAlert } from './firebaseService.js';

export const triggerSOSAlert = async (userId, location, triggerType = 'manual') => {
  try {
    // Get user and their trusted contacts
    const user = await User.findById(userId).populate('trustedContacts.contactId');
    if (!user) {
      throw new Error('User not found');
    }

    // Get all contacts sorted by priority
    const contacts = await Contact.find({ userId, canReceiveAlerts: true })
      .sort({ priority: -1 })
      .limit(5);

    // Create SOS event
    const sosEvent = new SOSEvent({
      userId,
      location,
      triggerType,
      status: 'triggered',
      notifiedContacts: contacts.map((contact) => ({
        contactId: contact._id,
        phone: contact.phone,
        name: contact.name,
      })),
      deviceInfo: {
        appVersion: '1.0.0',
      },
    });

    await sosEvent.save();

    // Send SMS alerts to all trusted contacts
    const locationLine = location.address || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
    const trackingLine = location.trackingLink ? `Live Tracking: ${location.trackingLink}` : null;
    const message = [
      `🚨 SOS ALERT from ${user.name}!`,
      `Location: ${locationLine}`,
      trackingLine,
      `Time: ${new Date().toLocaleString()}`,
      'Please check on them immediately!',
    ].filter(Boolean).join('\n');

    const smsResults = contacts.length
      ? await Promise.all(
          contacts.map((contact) => sendSMSAlert(contact.phone, message))
        )
      : [];

    // Update notified contacts with send status
    sosEvent.notifiedContacts.forEach((contact, index) => {
      contact.status = smsResults[index].success ? 'sent' : 'failed';
    });
    await sosEvent.save();

    // Send push notifications if device tokens available
    const deviceTokens = contacts
      .map((c) => c.deviceToken)
      .filter((token) => token);
    
    if (deviceTokens.length > 0) {
      await sendSOSPushAlert(deviceTokens, user, location);
    }

    // Update user's last location
    user.lastLocationUpdate = new Date();
    await user.save();

    return {
      success: true,
      sosEventId: sosEvent._id,
      contactsNotified: contacts.length,
      smsResults,
    };
  } catch (error) {
    console.error('SOS trigger error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

export const getSOSEventDetails = async (sosEventId) => {
  try {
    const sosEvent = await SOSEvent.findById(sosEventId).populate('userId');
    return sosEvent;
  } catch (error) {
    console.error('Get SOS event error:', error.message);
    return null;
  }
};

export const acknowledgeSOSAlert = async (sosEventId, contactId) => {
  try {
    const sosEvent = await SOSEvent.findById(sosEventId);
    const contact = sosEvent.notifiedContacts.find(
      (c) => c.contactId.toString() === contactId
    );

    if (contact) {
      contact.acknowledgedAt = new Date();
      contact.status = 'acknowledged';
      await sosEvent.save();
    }

    return { success: true };
  } catch (error) {
    console.error('Acknowledge SOS error:', error.message);
    return { success: false, error: error.message };
  }
};

export const cancelSOSAlert = async (sosEventId, userId) => {
  try {
    const sosEvent = await SOSEvent.findById(sosEventId);
    
    if (sosEvent.userId.toString() !== userId) {
      throw new Error('Unauthorized');
    }

    sosEvent.status = 'resolved';
    await sosEvent.save();

    return { success: true };
  } catch (error) {
    console.error('Cancel SOS error:', error.message);
    return { success: false, error: error.message };
  }
};
