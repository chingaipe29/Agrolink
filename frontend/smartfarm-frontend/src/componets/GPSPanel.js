import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Navigation, MapPin, Play, Square, History, Calendar, RefreshCw, Target } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const GPSPanel = ({ addAlert }) => {
  const [formData, setFormData] = useState({
    latitude: 40.7128,
    longitude: -74.0060
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [mapCenter, setMapCenter] = useState([40.7128, -74.0060]);
  const [mapZoom, setMapZoom] = useState(13);

  const farmBoundary = {
    center: [40.7128, -74.0060],
    radius: 2000,
  };

  useEffect(() => {
    setMapCenter([formData.latitude, formData.longitude]);
  }, [formData.latitude, formData.longitude]);

  useEffect(() => {
    if (showHistory) {
      loadHistory();
    }
  }, [showHistory]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await apiService.getGPSHistory(10);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load GPS history:', error);
      addAlert({
        type: 'error',
        message: 'Failed to load historical data',
        timestamp: new Date()
      });
    }
    setLoadingHistory(false);
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const result = await apiService.predict('gps', formData);
      setPrediction(result);
      addAlert({
        type: result.action === 'ALERT_OUT_OF_BOUND' ? 'warning' : 'info',
        message: `GPS: ${result.action} at ${formData.latitude}, ${formData.longitude}`,
        timestamp: new Date()
      });
      if (showHistory) {
        await loadHistory();
      }
    } catch (error) {
      addAlert({
        type: 'error',
        message: 'Prediction failed',
        timestamp: new Date()
      });
    }
    setLoading(false);
  };

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setFormData({
      latitude: lat,
      longitude: lng
    });
  };

  const isWithinFarm = (lat, lng) => {
    const [centerLat, centerLng] = farmBoundary.center;
    const distance = Math.sqrt(
      Math.pow(lat - centerLat, 2) + Math.pow(lng - centerLng, 2)
    ) * 111;
    return distance <= (farmBoundary.radius / 1000);
  };

  const presetLocations = [
    { name: 'New York', lat: 40.7128, lng: -74.0060 },
    { name: 'London', lat: 51.5074, lng: -0.1278 },
    { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
    { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
    { name: 'Farm Center', lat: 40.7128, lng: -74.0060 }
  ];

  return (
    <div className="panel">
      <div className="panel-header">
        <Navigation size={24} />
        <h2>GPS Geofencing System</h2>
        <div className="header-actions">
          <button 
            className="history-btn"
            onClick={() => setShowHistory(!showHistory)}
          >
            <History size={16} />
            {showHistory ? 'Hide History' : 'Show History'}
          </button>
          {showHistory && (
            <button className="refresh-btn" onClick={loadHistory} disabled={loadingHistory}>
              <RefreshCw size={16} className={loadingHistory ? 'spinning' : ''} />
            </button>
          )}
        </div>
      </div>
      
      <div className="panel-content">
        {!showHistory ? (
          <>
            <div className="gps-layout">
              {/* Map Section */}
              <div className="map-container">
                <h3>Interactive Farm Map</h3>
                <div className="map-wrapper">
                  <MapContainer
                    center={mapCenter}
                    zoom={mapZoom}
                    style={{ height: '400px', width: '100%' }}
                    onClick={handleMapClick}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    
                    <Circle
                      center={farmBoundary.center}
                      radius={farmBoundary.radius}
                      color="blue"
                      fillColor="blue"
                      fillOpacity={0.1}
                    />
                    
                    <Marker position={[formData.latitude, formData.longitude]}>
                      <Popup>
                        <div>
                          <strong>Selected Location</strong><br />
                          Lat: {formData.latitude.toFixed(4)}<br />
                          Lng: {formData.longitude.toFixed(4)}<br />
                          Status: {isWithinFarm(formData.latitude, formData.longitude) ? '✅ Within Farm' : '🚨 Outside Farm'}
                        </div>
                      </Popup>
                    </Marker>
                    
                    <Marker position={farmBoundary.center}>
                      <Popup>
                        <div>
                          <strong>Farm Center</strong><br />
                          Security Perimeter: {farmBoundary.radius}m radius
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
                <p className="map-instructions">Click anywhere on the map to set coordinates</p>
              </div>

              {/* Control Section */}
              <div className="gps-controls">
                <div className="control-form">
                  <h3>Current Coordinates</h3>
                  <div className="input-data-display">
                    <div className="data-item">
                      <MapPin size={16} />
                      <span>Latitude: {formData.latitude.toFixed(6)}</span>
                    </div>
                    <div className="data-item">
                      <MapPin size={16} />
                      <span>Longitude: {formData.longitude.toFixed(6)}</span>
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={formData.latitude}
                      onChange={(e) => setFormData({...formData, latitude: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div className="input-group">
                    <label>Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={formData.longitude}
                      onChange={(e) => setFormData({...formData, longitude: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div className="preset-locations">
                    <label>Quick Locations:</label>
                    <div className="location-buttons">
                      {presetLocations.map((location) => (
                        <button
                          key={location.name}
                          type="button"
                          className="small"
                          onClick={() => {
                            setFormData({
                              latitude: location.lat,
                              longitude: location.lng
                            });
                            setMapCenter([location.lat, location.lng]);
                            setMapZoom(13);
                          }}
                        >
                          {location.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button onClick={handlePredict} disabled={loading}>
                    {loading ? <Square size={16} /> : <Target size={16} />}
                    {loading ? 'Processing...' : 'Check Location Status'}
                  </button>
                </div>

                {prediction && (
                  <div className="prediction-result">
                    <h3>Location Analysis</h3>
                    <div className="result-grid">
                      <div className="result-item">
                        <label>Action:</label>
                        <span className={prediction.action === 'ALERT_OUT_OF_BOUND' ? 'action-warning' : 'action-success'}>
                          {prediction.action}
                        </span>
                      </div>
                      <div className="result-item">
                        <label>Prediction Value:</label>
                        <span>{prediction.prediction_value}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="history-section">
            <h3><Calendar size={20} /> GPS Tracking History</h3>
            {loadingHistory ? (
              <div className="loading">Loading history...</div>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-header">
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                      <span className={`action-badge ${item.action_taken === 'ALERT_OUT_OF_BOUND' ? 'warning' : 'success'}`}>
                        {item.action_taken}
                      </span>
                    </div>
                    <div className="history-data">
                      <div className="data-point">
                        <MapPin size={14} />
                        <span>Lat: {item.latitude.toFixed(6)}</span>
                      </div>
                      <div className="data-point">
                        <MapPin size={14} />
                        <span>Lng: {item.longitude.toFixed(6)}</span>
                      </div>
                    </div>
                    {item.device && (
                      <div className="device-info">
                        <small>Device: {item.device.name}</small>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GPSPanel;