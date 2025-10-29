import React from 'react';
import { Home, Droplets, Cpu, Shield, Navigation as NavIcon, BarChart3 } from 'lucide-react';

const Navigation = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'irrigation', label: 'Irrigation', icon: Droplets },
    { id: 'poultry', label: 'Poultry', icon: Cpu },
    { id: 'fence', label: 'Fence Security', icon: Shield },
    { id: 'gps', label: 'GPS Tracking', icon: NavIcon }
  ];

  return (
    <nav className="navigation">
      <div className="nav-header">
        <BarChart3 size={32} />
        <h3>Smart Farm AI</h3>
      </div>
      <div className="nav-items">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;