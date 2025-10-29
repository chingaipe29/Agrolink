import React from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const AlertSystem = ({ alerts }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'error': return AlertCircle;
      case 'warning': return AlertTriangle;
      case 'success': return CheckCircle;
      default: return Info;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'error': return '#f56565';
      case 'warning': return '#ed8936';
      case 'success': return '#48bb78';
      default: return '#4299e1';
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="alert-system">
      {alerts.map((alert, index) => {
        const Icon = getIcon(alert.type);
        return (
          <div key={index} className={`alert ${alert.type}`}>
            <div className="alert-header">
              <Icon size={16} color={getColor(alert.type)} />
              <span className="alert-title">
                {alert.type.toUpperCase()}
              </span>
              <span className="alert-time">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <p className="alert-message">{alert.message}</p>
          </div>
        );
      })}
    </div>
  );
};

export default AlertSystem;