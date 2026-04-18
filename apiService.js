import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to all requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear auth token and redirect to login
      await AsyncStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (name, email, phone, password) =>
    api.post('/auth/register', { name, email, phone, password, confirmPassword: password }),
  
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  
  updateDeviceToken: (deviceToken) =>
    api.post('/auth/device-token', { deviceToken }),
  
  getProfile: () =>
    api.get('/auth/profile'),
};

export const sosService = {
  trigger: (latitude, longitude, address) =>
    api.post('/sos/trigger', { latitude, longitude, address }),
  
  getHistory: (limit = 10) =>
    api.get('/sos/history', { params: { limit } }),
  
  cancelAlert: (sosEventId) =>
    api.post(`/sos/${sosEventId}/cancel`),
};

export const locationService = {
  updateLocation: (latitude, longitude, accuracy) =>
    api.post('/location/update', { latitude, longitude, accuracy }),
  
  getLiveLocation: (userId) =>
    api.get(`/location/live/${userId}`),
  
  getHistory: (hoursBack = 24) =>
    api.get('/location/history', { params: { hoursBack } }),
  
  startSharing: (trustedContactIds = []) =>
    api.post('/location/sharing/start', { trustedContactIds }),
  
  stopSharing: () =>
    api.post('/location/sharing/stop'),
  
  reportIncident: (latitude, longitude, category, description) =>
    api.post('/location/incident/report', { latitude, longitude, category, description }),
  
  getHeatmap: (minLat, maxLat, minLng, maxLng) =>
    api.get('/location/heatmap', { params: { minLat, maxLat, minLng, maxLng } }),
};

export const contactService = {
  add: (name, phone, relationship, priority) =>
    api.post('/contacts/add', { name, phone, relationship, priority }),
  
  getList: () =>
    api.get('/contacts'),
  
  update: (contactId, data) =>
    api.put(`/contacts/${contactId}`, data),
  
  delete: (contactId) =>
    api.delete(`/contacts/${contactId}`),
};

export default api;
