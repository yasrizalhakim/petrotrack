import axios from 'axios';
import * as Keychain from 'react-native-keychain';

// For Android emulator, 10.0.2.2 maps to your PC's localhost
// For a real device on the same WiFi, replace with your PC's local IP e.g. http://192.168.1.x:3000
const BASE_URL = 'http://10.0.2.2:3000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach stored JWT token to every outgoing request
api.interceptors.request.use(async config => {
  try {
    const credentials = await Keychain.getGenericPassword({service: 'petrotrack'});
    if (credentials) {
      config.headers.Authorization = `Bearer ${credentials.password}`;
    }
  } catch {
    // No token stored — request goes out without auth header
  }
  return config;
});

// On 401, clear stored token (session expired)
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      await Keychain.resetGenericPassword({service: 'petrotrack'});
    }
    return Promise.reject(error);
  },
);

export default api;
