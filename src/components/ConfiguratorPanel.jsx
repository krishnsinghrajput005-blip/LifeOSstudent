import React from 'react';
import { Eye, Sun, Settings, Compass, HelpCircle } from 'lucide-react';

export default function ConfiguratorPanel({
  carColor,
  setCarColor,
  headlightsOn,
  setHeadlightsOn,
  underglowOn,
  setUnderglowOn,
  doorsOpen,
  setDoorsOpen,
  revEngine // Rev function triggered when paint changes
}) {
  const swatches = [
    { name: 'Sovereign Gold', hex: '#d4af37', metal: '100%', spec: 'Imperial Lustre' },
    { name: 'Velvet Crimson', hex: '#800020', metal: '92%', spec: 'Burgundy Coat' },
    { name: 'Royal Emerald', hex: '#004b23', metal: '88%', spec: 'Chroma Jade' },
    { name: 'Cobalt Sapphire', hex: '#0f4c81', metal: '95%', spec: 'Deep Ice Gloss' },
    { name: 'Obsidian Chrome', hex: '#3a3a3a', metal: '100%', spec: 'Mirror Polished' }
  ];

  const handleColorChange = (colorHex) => {
    setCarColor(colorHex);
    revEngine(); // Synthesize rev sound
  };

  return (
    <div className="configurator-panel">
      <div className="panel-header">
        <Settings className="panel-header-icon spinner" size={18} />
        <h2>BESPOKE STUDIO</h2>
      </div>

      {/* Paint Swatches */}
      <div className="config-section">
        <span className="config-label">ROYAL PAINT SELECTION</span>
        <div className="paint-grid">
          {swatches.map((swatch) => (
            <button
              key={swatch.hex}
              className={`paint-swatch ${carColor === swatch.hex ? 'active' : ''}`}
              style={{ '--swatch-color': swatch.hex }}
              onClick={() => handleColorChange(swatch.hex)}
              title={swatch.name}
            >
              <span className="swatch-check">✓</span>
            </button>
          ))}
        </div>
        <div className="paint-details">
          {swatches.map((swatch) => (
            carColor === swatch.hex && (
              <div key={swatch.hex} className="paint-meta-fade">
                <span className="paint-name">{swatch.name}</span>
                <div className="paint-stats">
                  <span>Reflectivity: {swatch.metal}</span>
                  <span>•</span>
                  <span>Finish: {swatch.spec}</span>
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Interactive Toggles */}
      <div className="config-section">
        <span className="config-label">AERO-ACTIVE CONTROLS</span>
        <div className="toggle-group">
          
          {/* Headlights */}
          <div className="toggle-row">
            <div className="toggle-info">
              <Sun size={16} className={headlightsOn ? 'glow-cyan' : ''} />
              <div>
                <span className="toggle-title">Headlamps</span>
                <span className="toggle-desc">High-beam neon projectors</span>
              </div>
            </div>
            <button 
              className={`toggle-switch ${headlightsOn ? 'on' : ''}`}
              onClick={() => setHeadlightsOn(!headlightsOn)}
            />
          </div>

          {/* Scissor Doors */}
          <div className="toggle-row">
            <div className="toggle-info">
              <Compass size={16} className={doorsOpen ? 'glow-cyan' : ''} />
              <div>
                <span className="toggle-title">Scissor Doors</span>
                <span className="toggle-desc">Pivoted vertical doors</span>
              </div>
            </div>
            <button 
              className={`toggle-switch ${doorsOpen ? 'on' : ''}`}
              onClick={() => setDoorsOpen(!doorsOpen)}
            />
          </div>

          {/* Underglow */}
          <div className="toggle-row">
            <div className="toggle-info">
              <Eye size={16} className={underglowOn ? 'glow-cyan' : ''} />
              <div>
                <span className="toggle-title">Neon Underglow</span>
                <span className="toggle-desc">Ground-effect LED ring</span>
              </div>
            </div>
            <button 
              className={`toggle-switch ${underglowOn ? 'on' : ''}`}
              onClick={() => setUnderglowOn(!underglowOn)}
            />
          </div>

        </div>
      </div>

      {/* Tip Box */}
      <div className="config-tip-box">
        <HelpCircle size={14} className="tip-icon" />
        <p className="tip-text">
          Drag on the 3D viewport to inspect the vehicle from any angle. Hover elements to activate gold indicators.
        </p>
      </div>
    </div>
  );
}
