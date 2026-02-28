import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import SERVER_CONFIG from '../config/api.config';


// Robust platform detection for API base URL
let API_BASE_URL = 'http://54.174.219.57:5000/api';
// if (Platform.OS === 'android') {
//   API_BASE_URL = 'http://10.0.2.2:5000/api';
// } else if (Platform.OS === 'ios') {
//   API_BASE_URL = 'http://127.0.0.1:5000/api';
// } else if (typeof window !== 'undefined') {
//   // Web
//   API_BASE_URL = 'http://localhost:5000/api';
// } else {
//   // Fallback (physical device, etc.)
//   API_BASE_URL = 'http://localhost:5000/api';
// }

const api = axios.create({
  baseURL: API_BASE_URL,
 
});

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Log detailed error information for debugging
    console.log('[API Error]', {
      message: error.message,
      code: error.code,
      baseURL: API_BASE_URL,
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data
    });
    
    if (error.response && error.response.status === 401) {
      await AsyncStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
