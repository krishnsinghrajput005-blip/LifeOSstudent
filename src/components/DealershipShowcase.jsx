import React from 'react';
import { Award, Zap, HelpCircle, ArrowRight } from 'lucide-react';

export default function DealershipShowcase({ onSelectCar, currentCarColor }) {
  const cars = [
    {
      id: 'sls-amg',
      name: 'Mercedes-AMG SLS Coupe',
      type: 'Gullwing Supercar',
      price: 220000,
      color: '#c0c0c0',
      specs: { accel: '3.5s', speed: '196 mph', range: '14 mpg', power: '622 hp' },
      badge: 'AMG SLS'
    },
    {
      id: 'maybach',
      name: 'Mercedes-Maybach S-Class',
      type: 'Bespoke Executive Sedan',
      price: 195000,
      color: '#800020',
      specs: { accel: '4.5s', speed: '155 mph', range: '20 mpg', power: '496 hp' },
      badge: 'Maybach V8'
    },
    {
      id: 'g-wagon',
      name: 'Mercedes-AMG G 63',
      type: 'Premium SUV Icon',
      price: 180000,
      color: '#3a3a3a',
      specs: { accel: '4.5s', speed: '137 mph', range: '13 mpg', power: '577 hp' },
      badge: 'G-Wagon AMG'
    },
    {
      id: 'eqs-sedan',
      name: 'Mercedes-EQ EQS Sedan',
      type: 'Luxury Electric Sedan',
      price: 105000,
      color: '#0f4c81',
      specs: { accel: '4.1s', speed: '130 mph', range: '340 mi', power: '329 hp' },
      badge: 'EQ Electric'
    }
  ];

  return (
    <div className="showcase-section">
      <div className="section-header">
        <Award className="section-header-icon" size={24} />
        <h2>IMPERIAL INVENTORY</h2>
        <p>Hand-crafted masterpieces. Configured in real-time, built for eternity.</p>
      </div>

      <div className="inventory-grid">
        {cars.map((car) => (
          <div key={car.id} className="inventory-card">
            <div className="card-badge-row">
              <span className="card-badge">{car.badge}</span>
              <span className="card-price">${car.price.toLocaleString()}</span>
            </div>

            <div className="card-main">
              <h3 className="car-name">{car.name}</h3>
              <span className="car-type">{car.type}</span>
            </div>

            {/* Visual indicator of the car color */}
            <div className="color-preview-bar">
              <div 
                className="color-pill" 
                style={{ backgroundColor: car.color, boxShadow: `0 0 10px ${car.color}aa` }} 
              />
              <span className="color-label">Default Spec Paint</span>
            </div>

            {/* Performance Grid */}
            <div className="card-specs">
              <div className="card-spec-item">
                <span className="spec-label"><Zap size={10} /> 0-60</span>
                <span className="spec-val">{car.specs.accel}</span>
              </div>
              <div className="card-spec-item">
                <span className="spec-label">Velocity</span>
                <span className="spec-val">{car.specs.speed}</span>
              </div>
              <div className="card-spec-item">
                <span className="spec-label">Range</span>
                <span className="spec-val">{car.specs.range}</span>
              </div>
              <div className="card-spec-item">
                <span className="spec-label">Output</span>
                <span className="spec-val">{car.specs.power}</span>
              </div>
            </div>

            <button 
              className="select-model-btn"
              onClick={() => onSelectCar(car.price, car.color, car.name)}
            >
              <span>CONFIGURE MODEL</span>
              <ArrowRight size={14} className="arrow-icon" />
            </button>
          </div>
        ))}
      </div>

      <div className="custom-banner">
        <div className="banner-content">
          <h4>Looking for a Bespoke Custom Build?</h4>
          <p>Contact our concierge team to tailor special armored alloys, silk interior embroidery, or multi-tone chrome wraps.</p>
        </div>
        <button 
          className="concierge-btn"
          onClick={() => {
            const element = document.getElementById('section-3');
            if (element) element.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          CONNECT CONCIERGE
        </button>
      </div>
    </div>
  );
}
