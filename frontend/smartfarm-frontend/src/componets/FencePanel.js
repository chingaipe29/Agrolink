import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Shield, AlertTriangle, Play, Square, History, Calendar, RefreshCw } from 'lucide-react';

const FencePanel = ({ addAlert }) => {
  const [formData, setFormData] = useState({
    intrusion_detected: 0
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
      const data = await apiService.getFenceHistory(10);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load fence history:', error);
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
      const result = await apiService.predict('fence', formData);
      setPrediction(result);
      addAlert({
        type: result.action === 'ALERT_ON' ? 'error' : 'success',
        message: `Fence: ${result.action}`,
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

  return (
    <div className="panel">
      <div className="panel-header">
        <Shield size={24} />
        <h2>Fence Security System</h2>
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
              <h3>Current Security Status</h3>
              <div className="input-data-display">
                <div className="data-item">
                  <AlertTriangle size={16} />
                  <span>Intrusion: {formData.intrusion_detected ? 'DETECTED' : 'CLEAR'}</span>
                </div>
              </div>

              <div className="input-group">
                <label>Intrusion Status</label>
                <select
                  value={formData.intrusion_detected}
                  onChange={(e) => setFormData({...formData, intrusion_detected: parseInt(e.target.value)})}
                >
                  <option value={0}>No Intrusion</option>
                  <option value={1}>Intrusion Detected</option>
                </select>
              </div>

              <button onClick={handlePredict} disabled={loading}>
                {loading ? <Square size={16} /> : <Play size={16} />}
                {loading ? 'Processing...' : 'Check Security Status'}
              </button>
            </div>

            {prediction && (
              <div className="prediction-result">
                <h3>Security Analysis</h3>
                <div className="result-grid">
                  <div className="result-item">
                    <label>Action:</label>
                    <span className={prediction.action === 'ALERT_ON' ? 'action-warning' : 'action-success'}>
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
          </>
        ) : (
          <div className="history-section">
            <h3><Calendar size={20} /> Security History</h3>
            {loadingHistory ? (
              <div className="loading">Loading history...</div>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-header">
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                      <span className={`action-badge ${item.action_taken === 'ALERT_ON' ? 'warning' : 'success'}`}>
                        {item.action_taken}
                      </span>
                    </div>
                    <div className="history-data">
                      <div className="data-point">
                        <AlertTriangle size={14} />
                        <span>{item.intrusion_detected ? 'INTRUSION' : 'CLEAR'}</span>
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

export default FencePanel;