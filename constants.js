export const API_BASE_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    PROFILE: '/auth/profile',
    DEVICE_TOKEN: '/auth/device-token',
  },
  SOS: {
    TRIGGER: '/sos/trigger',
    HISTORY: '/sos/history',
    CANCEL: '/sos/:sosEventId/cancel',
  },
  LOCATION: {
    UPDATE: '/location/update',
    LIVE: '/location/live/:userId',
    HISTORY: '/location/history',
    SHARING_START: '/location/sharing/start',
    SHARING_STOP: '/location/sharing/stop',
    HEATMAP: '/location/heatmap',
    REPORT_INCIDENT: '/location/incident/report',
  },
  CONTACTS: {
    ADD: '/contacts/add',
    LIST: '/contacts',
    UPDATE: '/contacts/:contactId',
    DELETE: '/contacts/:contactId',
  },
};

export const SOS_SETTINGS = {
  MAX_CONTACTS: 5,
  AUTO_TRIGGER_TIMEOUT: 3000, // 3 seconds
  LOCATION_UPDATE_INTERVAL: 5000, // 5 seconds
  MIN_SHAKE_INTENSITY: 5,
  MAX_SHAKE_INTENSITY: 10,
};
