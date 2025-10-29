import axios from 'axios';

const API_BASE_URL = 'http://172.16.0.20:8000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens if needed
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export const apiService = {
  // Predictions
  predict: async (device, data) => {
    try {
      const response = await apiClient.post('/predict/', {
        device,
        ...data
      });
      return response.data;
    } catch (error) {
      console.error('Prediction API Error:', error);
      throw new Error(error.response?.data?.error || 'Prediction failed');
    }
  },

  // Historical Data Endpoints
  getIrrigationHistory: async (limit = 10, offset = 0) => {
    try {
      const response = await apiClient.get(`/history/irrigation/?limit=${limit}&offset=${offset}`);
      return response.data;
    } catch (error) {
      console.error('Irrigation History API Error:', error);
      // Return static fallback data if API fails
      return [
        {
          id: 1,
          soil_moisture: 35,
          temperature: 28,
          humidity: 65,
          water_level: 85,
          prediction: "1",
          action_taken: "PUMP_OFF",
          timestamp: "2025-09-09T10:30:00Z",
          device: { name: "Irrigation System #1" }
        },
        {
          id: 2,
          soil_moisture: 15,
          temperature: 32,
          humidity: 45,
          water_level: 60,
          prediction: "1",
          action_taken: "PUMP_ON",
          timestamp: "2025-09-09T09:15:00Z",
          device: { name: "Irrigation System #1" }
        }
      ];
    }
  },

  getPoultryHistory: async (limit = 10, offset = 0) => {
    try {
      const response = await apiClient.get(`/history/poultry/?limit=${limit}&offset=${offset}`);
      return response.data;
    } catch (error) {
      console.error('Poultry History API Error:', error);
      return [
        {
          id: 1,
          temperature: 25,
          humidity: 65,
          prediction: "0",
          action_taken: "FAN_OFF",
          timestamp: "2025-09-09T11:20:00Z",
          device: { name: "Poultry Control #1" }
        },
        {
          id: 2,
          temperature: 32,
          humidity: 75,
          prediction: "1",
          action_taken: "FAN_ON",
          timestamp: "2025-09-09T10:45:00Z",
          device: { name: "Poultry Control #1" }
        }
      ];
    }
  },

  getFenceHistory: async (limit = 10, offset = 0) => {
    try {
      const response = await apiClient.get(`/history/fence/?limit=${limit}&offset=${offset}`);
      return response.data;
    } catch (error) {
      console.error('Fence History API Error:', error);
      return [
        {
          id: 1,
          intrusion_detected: true,
          prediction: "1",
          action_taken: "ALERT_ON",
          timestamp: "2025-09-09T12:15:00Z",
          device: { name: "Fence Security #1" }
        },
        {
          id: 2,
          intrusion_detected: false,
          prediction: "0",
          action_taken: "ALERT_OFF",
          timestamp: "2025-09-09T11:30:00Z",
          device: { name: "Fence Security #1" }
        }
      ];
    }
  },

  getGPSHistory: async (limit = 10, offset = 0) => {
    try {
      const response = await apiClient.get(`/history/gps/?limit=${limit}&offset=${offset}`);
      return response.data;
    } catch (error) {
      console.error('GPS History API Error:', error);
      return [
        {
          id: 1,
          latitude: 40.7128,
          longitude: -74.0060,
          prediction: "0",
          action_taken: "OK",
          timestamp: "2025-09-09T13:45:00Z",
          device: { name: "GPS Tracker #1" }
        },
        {
          id: 2,
          latitude: 51.5074,
          longitude: -0.1278,
          prediction: "1",
          action_taken: "ALERT_OUT_OF_BOUND",
          timestamp: "2025-09-09T12:30:00Z",
          device: { name: "GPS Tracker #1" }
        }
      ];
    }
  },

  // Device Management
  getDevices: async (deviceType = null) => {
    try {
      const url = deviceType ? `/devices/?type=${deviceType}` : '/devices/';
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Devices API Error:', error);
      return [];
    }
  },

  getDeviceById: async (deviceId) => {
    try {
      const response = await apiClient.get(`/devices/${deviceId}/`);
      return response.data;
    } catch (error) {
      console.error('Device API Error:', error);
      return null;
    }
  },

  createDevice: async (deviceData) => {
    try {
      const response = await apiClient.post('/devices/', deviceData);
      return response.data;
    } catch (error) {
      console.error('Create Device API Error:', error);
      throw new Error(error.response?.data?.error || 'Failed to create device');
    }
  },

  // Statistics and Analytics
  getDeviceStats: async (deviceType, period = 'day') => {
    try {
      const response = await apiClient.get(`/stats/${deviceType}/?period=${period}`);
      return response.data;
    } catch (error) {
      console.error('Stats API Error:', error);
      return {
        total_predictions: 0,
        average_accuracy: 0,
        most_common_action: 'N/A',
        predictions_by_hour: []
      };
    }
  },

  // System Health
  getSystemStatus: async () => {
    try {
      const response = await apiClient.get('/system/status/');
      return response.data;
    } catch (error) {
      console.error('System Status API Error:', error);
      return {
        status: 'offline',
        database: 'offline',
        ml_models: 'offline',
        last_check: new Date().toISOString()
      };
    }
  },

  // Authentication (if needed)
  login: async (credentials) => {
    try {
      const response = await apiClient.post('/auth/login/', credentials);
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      return response.data;
    } catch (error) {
      console.error('Login API Error:', error);
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },

  logout: async () => {
    localStorage.removeItem('authToken');
    return Promise.resolve();
  },

  // Utility function to check API connectivity
  healthCheck: async () => {
    try {
      const response = await apiClient.get('/health/');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
};

// Utility function for error handling
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data.error || `Server error: ${error.response.status}`;
  } else if (error.request) {
    // Network error
    return 'Network error: Could not connect to server';
  } else {
    // Other errors
    return error.message || 'An unexpected error occurred';
  }
};

// Utility function for retrying failed requests
export const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};

export default apiService;