import React from 'react';
import { Volume2, VolumeX, Shield, Disc } from 'lucide-react';

export default function Navbar({ 
  activeSection, 
  setActiveSection, 
  engineSoundOn, 
  toggleEngineSound 
}) {
  const navItems = [
    { label: 'Sovereign', section: 0 },
    { label: 'Configurator', section: 1 },
    { label: 'Inventory', section: 2 },
    { label: 'Deal Simulator', section: 3 }
  ];

  const handleNavClick = (sectionIndex) => {
    setActiveSection(sectionIndex);
    const element = document.getElementById(`section-${sectionIndex}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="navbar-container">
      <div className="nav-brand" onClick={() => handleNavClick(0)}>
        <Shield className="brand-icon" size={24} />
        <span className="brand-title">MERCEDES-BENZ</span>
        <span className="brand-subtitle">VIP SHOWROOM</span>
      </div>

      <div className="nav-menu">
        {navItems.map((item) => (
          <button
            key={item.section}
            className={`nav-link ${activeSection === item.section ? 'active' : ''}`}
            onClick={() => handleNavClick(item.section)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="nav-actions">
        <button 
          className={`sound-toggle-btn ${engineSoundOn ? 'active' : ''}`} 
          onClick={toggleEngineSound}
          title={engineSoundOn ? 'Mute Engine Hum' : 'Ignite Engine Sound'}
        >
          {engineSoundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span className="sound-text">{engineSoundOn ? 'ENGINE ON' : 'IGNITE ENGINE'}</span>
          {engineSoundOn && <span className="sound-pulse-dot" />}
        </button>
        
        <button 
          className="vip-cta-btn" 
          onClick={() => handleNavClick(3)}
        >
          <Disc size={16} className="rotating-disc" />
          <span>VIP RESERVE</span>
        </button>
      </div>
    </nav>
  );
}
