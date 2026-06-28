import React, { useState } from 'react';
import { ShieldCheck, Award, FileText, Send, Sparkles, RefreshCw } from 'lucide-react';

export default function VIPBooking({ 
  carName, 
  carColor, 
  estimatedPayment, 
  term, 
  isLease,
  triggerCelebration // Triggers visual/audio celebratory engine rev
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('gold');
  const [customRequest, setCustomRequest] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [certId, setCertId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email) return;

    // Generate custom certificate ID
    const randomHex = Math.random().toString(16).substring(2, 6).toUpperCase();
    const currentYear = new Date().getFullYear();
    setCertId(`SOV-${currentYear}-${randomHex}`);
    
    setIsSubmitted(true);
    triggerCelebration(); // Play rev & celebration animations
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setName('');
    setEmail('');
    setCustomRequest('');
  };

  const colorNames = {
    '#c0c0c0': 'Iridium Silver Metallic',
    '#d4af37': 'AMG Desert Gold Metallic',
    '#800020': 'Velvet Crimson Deep Gloss',
    '#3a3a3a': 'Obsidian Matte Black',
    '#0f4c81': 'Cobalt Sapphire Metallic'
  };
  const resolvedColorName = colorNames[carColor.toLowerCase()] || 'Bespoke Designo Finish';

  return (
    <div className="booking-section">
      {!isSubmitted ? (
        <div className="booking-card">
          <div className="booking-header">
            <ShieldCheck className="booking-header-icon" size={24} />
            <h2>SECURE VIP RESERVATION</h2>
            <p>Initiate your allocation protocol. Secured offline, processed instantly.</p>
          </div>

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label>FULL LEGAL NAME</label>
              <input
                type="text"
                required
                placeholder="Lord Alexander Sterling"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>VIP COMMUNICATION EMAIL</label>
              <input
                type="email"
                required
                placeholder="sterling@vip-mercedes.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>ASSET ACQUISITION PROTOCOL</label>
              <div className="payment-options">
                <button
                  type="button"
                  className={`payment-option-btn ${paymentMethod === 'gold' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('gold')}
                >
                  <Award size={14} />
                  <span>Gold-Backed Vault</span>
                </button>
                <button
                  type="button"
                  className={`payment-option-btn ${paymentMethod === 'eth' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('eth')}
                >
                  <Sparkles size={14} />
                  <span>Ethereum (L2)</span>
                </button>
                <button
                  type="button"
                  className={`payment-option-btn ${paymentMethod === 'wire' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('wire')}
                >
                  <FileText size={14} />
                  <span>VIP Wire Transfer</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>BESPOKE SPECIAL REQUESTS (CUSTOM EMBROIDERY, ARMOR, ETC.)</label>
              <textarea
                placeholder="Include custom matte carbon elements, gold wheel pins, or specific underglow frequency settings..."
                value={customRequest}
                onChange={(e) => setCustomRequest(e.target.value)}
                className="form-textarea"
                rows={3}
              />
            </div>

            {estimatedPayment > 0 && (
              <div className="booking-summary-banner">
                <span>Configured Deal: <strong>{isLease ? 'Lease' : 'Finance'}</strong> for <strong>{term}mo</strong> at <strong>${estimatedPayment.toLocaleString()}/mo</strong></span>
              </div>
            )}

            <button type="submit" className="submit-reservation-btn">
              <Send size={16} />
              <span>TRANSMIT VIP PROTOCOL</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="certificate-card">
          <div className="cert-border-glow" />
          
          <div className="cert-gold-leaf" />
          <div className="cert-gold-leaf-right" />

          <div className="cert-header">
            <Award className="cert-emblem animate-float" size={56} />
            <h2 className="gold-gradient-text">MERCEDES-BENZ</h2>
            <span className="cert-subtitle">OFFICIAL VEHICLE ACQUISITION DECREE</span>
          </div>

          <div className="cert-divider" />

          <div className="cert-body">
            <p className="cert-intro">
              This certificate confirms the digital reservation and production queue placement of the premium asset listed below.
            </p>

            <div className="cert-spec-list">
              <div className="cert-spec-row">
                <span className="cert-label">ALLOCATED MODEL:</span>
                <span className="cert-value">{carName}</span>
              </div>
              <div className="cert-spec-row">
                <span className="cert-label">SPECIFICATION PAINT:</span>
                <span className="cert-value">{resolvedColorName}</span>
              </div>
              <div className="cert-spec-row">
                <span className="cert-label">PAYMENT CHANNEL:</span>
                <span className="cert-value">
                  {paymentMethod === 'gold' && 'Mercedes Gold Vault Reserve'}
                  {paymentMethod === 'eth' && 'Ethereum Ledger Protocol'}
                  {paymentMethod === 'wire' && 'VIP Imperial Wire Clearing'}
                </span>
              </div>
              {estimatedPayment > 0 && (
                <div className="cert-spec-row">
                  <span className="cert-label">VIP FUNDING TARGET:</span>
                  <span className="cert-value">${estimatedPayment.toLocaleString()}/month ({term}mo term)</span>
                </div>
              )}
              {customRequest && (
                <div className="cert-spec-row">
                  <span className="cert-label">SPECIAL REQUEST:</span>
                  <span className="cert-value italic">"{customRequest}"</span>
                </div>
              )}
            </div>

            <div className="cert-signatures">
              <div className="signature-block">
                <span className="sig-name">{name}</span>
                <span className="sig-title">ACQUIRING VIP</span>
              </div>
              <div className="signature-block">
                <span className="sig-seal">VALIDATED</span>
                <span className="sig-title">MERCEDES VIP SEAL</span>
              </div>
            </div>

            <div className="cert-meta">
              <span className="cert-serial">SERIAL NUMBER: {certId}</span>
              <span className="cert-stamp">EST. SHIPMENT: 7 DAYS VIA HELIPAD CLEARANCE</span>
            </div>
          </div>

          <div className="cert-divider" />

          <div className="cert-actions">
            <button className="cert-print-btn" onClick={() => window.print()}>
              <FileText size={16} />
              <span>EXPORT TO PDF</span>
            </button>
            
            <button className="cert-reset-btn" onClick={handleReset}>
              <RefreshCw size={16} />
              <span>CONFIG NEW ASSET</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
