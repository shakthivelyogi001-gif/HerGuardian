import io from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

let socket = null;

export const initializeSocket = (userId) => {
  if (!socket) {
    socket = io(SOCKET_URL);
  }

  socket.emit('join', userId);
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const emitLocationUpdate = (userId, latitude, longitude, accuracy) => {
  if (socket) {
    socket.emit('location-update', {
      userId,
      latitude,
      longitude,
      accuracy,
    });
  }
};

export const emitSOSAlert = (userId, contactIds, location) => {
  if (socket) {
    socket.emit('sos-alert', {
      userId,
      contactIds,
      location,
    });
  }
};

export const onLocationUpdate = (callback) => {
  if (socket) {
    socket.on('location-update', callback);
  }
};

export const onSOSNotification = (callback) => {
  if (socket) {
    socket.on('sos-notification', callback);
  }
};

export const removeLocationUpdateListener = () => {
  if (socket) {
    socket.off('location-update');
  }
};

export const removeSOSNotificationListener = () => {
  if (socket) {
    socket.off('sos-notification');
  }
};
