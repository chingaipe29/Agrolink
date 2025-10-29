import React, { useState, useEffect } from 'react';
import IrrigationPanel from './IrrigationPanel';
import PoultryPanel from './PoultryPanel';
import FencePanel from './FencePanel';
import GPSPanel from './GPSPanel';
import RealTimeMetrics from './RealTimeMetrics';
import AlertSystem from './AlertSystem';
import Navigation from './Navigation';
import { BarChart3, Cpu, Shield, Navigation as NavIcon, Droplets } from 'lucide-react';
import './../styles/App.css';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [alerts, setAlerts] = useState([]);

  const addAlert = (alert) => {
    setAlerts(prev => [alert, ...prev.slice(0, 9)]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'irrigation':
        return <IrrigationPanel addAlert={addAlert} />;
      case 'poultry':
        return <PoultryPanel addAlert={addAlert} />;
      case 'fence':
        return <FencePanel addAlert={addAlert} />;
      case 'gps':
        return <GPSPanel addAlert={addAlert} />;
      default:
        return (
          <div className="overview-grid">
            <RealTimeMetrics />
            <div className="quick-controls">
              <h3>Quick Controls</h3>
              <div className="control-cards">
                <div className="control-card" onClick={() => setActiveTab('irrigation')}>
                  <Droplets size={32} />
                  <span>Irrigation</span>
                </div>
                <div className="control-card" onClick={() => setActiveTab('poultry')}>
                  <Cpu size={32} />
                  <span>Poultry</span>
                </div>
                <div className="control-card" onClick={() => setActiveTab('fence')}>
                  <Shield size={32} />
                  <span>Fence</span>
                </div>
                <div className="control-card" onClick={() => setActiveTab('gps')}>
                  <NavIcon size={32} />
                  <span>GPS</span>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="dashboard-content">
        <header className="dashboard-header">
          <h1>
            <BarChart3 size={32} />
            Smart Farm AI Dashboard
          </h1>
          <AlertSystem alerts={alerts} />
        </header>
        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;