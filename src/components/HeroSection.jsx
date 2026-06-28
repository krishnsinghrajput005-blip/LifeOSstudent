import React from 'react';
import { ChevronDown, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export default function HeroSection({ onStartConfiguring }) {
  const specs = [
    { value: '3.5s', label: '0-60 MPH', desc: 'Dual-Clutch' },
    { value: '196 mph', label: 'Top Velocity', desc: 'AMG Speed' },
    { value: '622 hp', label: '6.2L V8 Engine', desc: 'Naturally Aspirated' },
    { value: 'Handcrafted', label: 'Affalterbach', desc: 'One Man, One Engine' }
  ];

  return (
    <div className="hero-section">
      <div className="hero-content">
        <div className="imperial-badge">
          <Sparkles size={14} className="sparkle-icon" />
          <span>SERIES M • EDITION SLS AMG GULLWING</span>
        </div>
        
        <h1 className="hero-title">
          THE <span className="gold-gradient-text">SLS AMG</span>
        </h1>
        
        <p className="hero-tagline">
          The ultimate expression of Mercedes-Benz engineering. A modern reincarnation 
          of the legendary Gullwing, combining pure V8 power with computational 3D luxury.
        </p>

        <div className="specs-grid">
          {specs.map((spec, idx) => (
            <div key={idx} className="spec-card">
              <div className="spec-icon-row">
                <Zap size={14} className="spec-glow-icon" />
                <span className="spec-label">{spec.label}</span>
              </div>
              <div className="spec-value">{spec.value}</div>
              <div className="spec-desc">{spec.desc}</div>
            </div>
          ))}
        </div>

        <div className="hero-actions">
          <button className="primary-glass-btn" onClick={onStartConfiguring}>
            <ShieldCheck size={18} />
            <span>ENTER CUSTOMIZER</span>
          </button>
          
          <button 
            className="secondary-outline-btn"
            onClick={() => {
              const element = document.getElementById('section-2');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>VIEW INVENTORY</span>
          </button>
        </div>
      </div>

      <div className="scroll-indicator" onClick={onStartConfiguring}>
        <span className="scroll-text">SCROLL TO DRIVE</span>
        <div className="scroll-mouse">
          <div className="scroll-wheel" />
        </div>
        <ChevronDown size={20} className="scroll-arrow" />
      </div>
    </div>
  );
}
