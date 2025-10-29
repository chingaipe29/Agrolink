export const API_BASE_URL = 'http://127.0.0.1:8000';

export const DEVICE_CONFIG = {
  irrigation: {
    name: 'Irrigation System',
    icon: '💧',
    fields: [
      { name: 'soil', label: 'Soil Moisture', type: 'number', min: 0, max: 100 },
      { name: 'temp', label: 'Temperature (°C)', type: 'number', min: -10, max: 50 },
      { name: 'humidity', label: 'Humidity (%)', type: 'number', min: 0, max: 100 },
      { name: 'water', label: 'Water Level', type: 'number', min: 0, max: 200 }
    ],
    color: 'blue'
  },
  poultry: {
    name: 'Poultry Farm',
    icon: '🐔',
    fields: [
      { name: 'temp', label: 'Temperature (°C)', type: 'number', min: 15, max: 40 },
      { name: 'humidity', label: 'Humidity (%)', type: 'number', min: 30, max: 90 }
    ],
    color: 'green'
  },
  fence: {
    name: 'Security Fence',
    icon: '🚨',
    fields: [
      { name: 'intrusion_detected', label: 'Intrusion Detected', type: 'select', options: [
        { value: 0, label: 'No Intrusion' },
        { value: 1, label: 'Intrusion Detected' }
      ]}
    ],
    color: 'red'
  },
  gps: {
    name: 'GPS Tracking',
    icon: '📍',
    fields: [
      { name: 'latitude', label: 'Latitude', type: 'number', step: '0.000001' },
      { name: 'longitude', label: 'Longitude', type: 'number', step: '0.000001' }
    ],
    color: 'purple'
  }
};