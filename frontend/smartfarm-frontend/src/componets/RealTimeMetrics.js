import React, { useState, useEffect } from 'react';
import { TrendingUp, Cpu, Droplets, Shield, Navigation } from 'lucide-react';

const RealTimeMetrics = () => {
  const [metrics, setMetrics] = useState({
    irrigation: { status: 'optimal', value: 72 },
    poultry: { status: 'normal', value: 65 },
    fence: { status: 'secure', value: 98 },
    gps: { status: 'tracking', value: 12 }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        irrigation: { ...prev.irrigation, value: Math.random() * 100 },
        poultry: { ...prev.poultry, value: Math.random() * 100 },
        fence: { ...prev.fence, value: Math.random() * 100 },
        gps: { ...prev.gps, value: Math.random() * 100 }
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const MetricCard = ({ title, value, status, icon: Icon, color }) => (
    <div className="metric-card">
      <div className="metric-header">
        <Icon size={20} color={color} />
        <h4>{title}</h4>
      </div>
      <div className="metric-value">
        <span className="value">{value.toFixed(1)}%</span>
        <span className={`status ${status}`}>{status}</span>
      </div>
      <div className="metric-progress">
        <div 
          className="progress-bar"
          style={{ width: `${value}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );

  return (
    <div className="metrics-panel">
      <div className="panel-header">
        <TrendingUp size={24} />
        <h2>Real-Time Metrics</h2>
      </div>
      <div className="metrics-grid">
        <MetricCard
          title="Irrigation"
          value={metrics.irrigation.value}
          status={metrics.irrigation.status}
          icon={Droplets}
          color="#4299e1"
        />
        <MetricCard
          title="Poultry"
          value={metrics.poultry.value}
          status={metrics.poultry.status}
          icon={Cpu}
          color="#48bb78"
        />
        <MetricCard
          title="Fence Security"
          value={metrics.fence.value}
          status={metrics.fence.status}
          icon={Shield}
          color="#ed8936"
        />
        <MetricCard
          title="GPS Tracking"
          value={metrics.gps.value}
          status={metrics.gps.status}
          icon={Navigation}
          color="#9f7aea"
        />
      </div>
    </div>
  );
};

export default RealTimeMetrics;