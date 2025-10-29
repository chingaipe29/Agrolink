import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Droplets, Thermometer, Gauge, Waves, Play, Square, History, Calendar, RefreshCw } from 'lucide-react';

const IrrigationPanel = ({ addAlert }) => {
  const [formData, setFormData] = useState({
    soil: 25,
    temp: 30,
    humidity: 60,
    water: 100
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (showHistory) {
      loadHistory();
    }
  }, [showHistory]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await apiService.getIrrigationHistory(10);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load irrigation history:', error);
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
      const result = await apiService.predict('irrigation', formData);
      setPrediction(result);
      addAlert({
        type: result.action === 'PUMP_ON' ? 'warning' : 'info',
        message: `Irrigation: ${result.action}`,
        timestamp: new Date()
      });
      // Refresh history after new prediction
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

  return (
    <div className="panel">
      <div className="panel-header">
        <Droplets size={24} />
        <h2>Irrigation Control System</h2>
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
            <div className="control-form">
              <h3>Current Input Data</h3>
              <div className="input-data-display">
                <div className="data-item">
                  <Gauge size={16} />
                  <span>Soil: {formData.soil}%</span>
                </div>
                <div className="data-item">
                  <Thermometer size={16} />
                  <span>Temp: {formData.temp}°C</span>
                </div>
                <div className="data-item">
                  <Waves size={16} />
                  <span>Humidity: {formData.humidity}%</span>
                </div>
                <div className="data-item">
                  <Droplets size={16} />
                  <span>Water: {formData.water}%</span>
                </div>
              </div>

              <div className="input-group">
                <label>Soil Moisture</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.soil}
                  onChange={(e) => setFormData({...formData, soil: parseInt(e.target.value)})}
                />
              </div>

              <div className="input-group">
                <label>Temperature (°C)</label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={formData.temp}
                  onChange={(e) => setFormData({...formData, temp: parseInt(e.target.value)})}
                />
              </div>

              <div className="input-group">
                <label>Humidity (%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.humidity}
                  onChange={(e) => setFormData({...formData, humidity: parseInt(e.target.value)})}
                />
              </div>

              <div className="input-group">
                <label>Water Level (%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.water}
                  onChange={(e) => setFormData({...formData, water: parseInt(e.target.value)})}
                />
              </div>

              <button onClick={handlePredict} disabled={loading}>
                {loading ? <Square size={16} /> : <Play size={16} />}
                {loading ? 'Processing...' : 'Predict Action'}
              </button>
            </div>

            {prediction && (
              <div className="prediction-result">
                <h3>AI Prediction Results</h3>
                <div className="result-grid">
                  <div className="result-item">
                    <label>Action:</label>
                    <span className={prediction.action === 'PUMP_ON' ? 'action-warning' : 'action-success'}>
                      {prediction.action}
                    </span>
                  </div>
                  <div className="result-item">
                    <label>Prediction Value:</label>
                    <span>{prediction.prediction_value}</span>
                  </div>
                  <div className="result-item">
                    <label>Timestamp:</label>
                    <span>{new Date().toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="history-section">
            <h3><Calendar size={20} /> Irrigation History</h3>
            {loadingHistory ? (
              <div className="loading">Loading history...</div>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-header">
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                      <span className={`action-badge ${item.action_taken === 'PUMP_ON' ? 'warning' : 'success'}`}>
                        {item.action_taken}
                      </span>
                    </div>
                    <div className="history-data">
                      <div className="data-point">
                        <Gauge size={14} />
                        <span>{item.soil_moisture}%</span>
                      </div>
                      <div className="data-point">
                        <Thermometer size={14} />
                        <span>{item.temperature}°C</span>
                      </div>
                      <div className="data-point">
                        <Waves size={14} />
                        <span>{item.humidity}%</span>
                      </div>
                      <div className="data-point">
                        <Droplets size={14} />
                        <span>{item.water_level}%</span>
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

export default IrrigationPanel;