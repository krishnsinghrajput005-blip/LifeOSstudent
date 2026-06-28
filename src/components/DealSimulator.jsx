import React, { useState, useEffect } from 'react';
import { Calculator, ShieldAlert, Award, ArrowRight } from 'lucide-react';

export default function DealSimulator({ carMSRP, carName, onProceedToBooking }) {
  const [msrp, setMsrp] = useState(carMSRP);
  const [downPayment, setDownPayment] = useState(25000);
  const [tradeIn, setTradeIn] = useState(0);
  const [term, setTerm] = useState(36); // Months
  const [isLease, setIsLease] = useState(true);
  const [monthlyPayment, setMonthlyPayment] = useState(0);

  // Sync MSRP if parent changes it via model selection
  useEffect(() => {
    setMsrp(carMSRP);
    // Adjust down payment automatically if MSRP is very high
    if (carMSRP > 250000) {
      setDownPayment(50000);
    } else {
      setDownPayment(25000);
    }
  }, [carMSRP]);

  // Recalculate monthly payment in real-time
  useEffect(() => {
    const principal = msrp - downPayment - tradeIn;
    if (principal <= 0) {
      setMonthlyPayment(0);
      return;
    }

    if (isLease) {
      // Simple lease calculation (depreciation + rent charge)
      const depreciation = principal * 0.55; // assume 45% residual value
      const monthlyDepreciation = depreciation / term;
      const moneyFactor = 0.00125; // ~3.0% APR
      const monthlyFinanceCharge = (principal + (principal * 0.45)) * moneyFactor;
      const totalLease = monthlyDepreciation + monthlyFinanceCharge;
      setMonthlyPayment(Math.round(totalLease));
    } else {
      // Standard finance amortization
      const annualRate = 0.045; // 4.5% APR
      const monthlyRate = annualRate / 12;
      const totalPayments = term;
      const x = Math.pow(1 + monthlyRate, totalPayments);
      const financePayment = (principal * x * monthlyRate) / (x - 1);
      setMonthlyPayment(Math.round(financePayment));
    }
  }, [msrp, downPayment, tradeIn, term, isLease]);

  return (
    <div className="simulator-section">
      <div className="section-header">
        <Calculator className="section-header-icon" size={24} />
        <h2>DEAL SIMULATOR</h2>
        <p>Tailor your imperial asset acquisition. Real-time rates, zero-friction VIP contracts.</p>
      </div>

      <div className="simulator-container">
        {/* Sliders Panel */}
        <div className="simulator-controls">
          <div className="deal-type-tabs">
            <button
              className={`deal-tab-btn ${isLease ? 'active' : ''}`}
              onClick={() => setIsLease(true)}
            >
              VIP LEASE (3% Eqv)
            </button>
            <button
              className={`deal-tab-btn ${!isLease ? 'active' : ''}`}
              onClick={() => setIsLease(false)}
            >
              VIP FINANCE (4.5% APR)
            </button>
          </div>

          {/* MSRP (ReadOnly or Small adjustment) */}
          <div className="slider-wrapper">
            <div className="slider-labels">
              <span className="slider-title">Configured MSRP ({carName})</span>
              <span className="slider-value">${msrp.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={100000}
              max={400000}
              step={5000}
              value={msrp}
              onChange={(e) => setMsrp(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          {/* Down Payment */}
          <div className="slider-wrapper">
            <div className="slider-labels">
              <span className="slider-title">VIP Capital Down Payment</span>
              <span className="slider-value">${downPayment.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={Math.min(150000, msrp - 20000)}
              step={2500}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          {/* Trade-In */}
          <div className="slider-wrapper">
            <div className="slider-labels">
              <span className="slider-title">Estimated Asset Trade-In Value</span>
              <span className="slider-value">${tradeIn.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={80000}
              step={1000}
              value={tradeIn}
              onChange={(e) => setTradeIn(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          {/* Term Months */}
          <div className="term-selector-wrapper">
            <span className="slider-title">Select Acquisition Term</span>
            <div className="term-tabs">
              {[24, 36, 48, 60].map((t) => (
                <button
                  key={t}
                  className={`term-btn ${term === t ? 'active' : ''}`}
                  onClick={() => setTerm(t)}
                >
                  {t} Months
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Invoice Receipt Glass Panel */}
        <div className="simulator-receipt">
          <div className="receipt-border-glow" />
          <div className="receipt-header">
            <Award className="receipt-icon" size={20} />
            <h3>VIP ACQUISITION INVOICE</h3>
            <span className="invoice-id">#MB-{Math.floor(100000 + Math.random() * 900000)}</span>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-details">
            <div className="receipt-row">
              <span>Model Configured:</span>
              <span className="bold-white">{carName}</span>
            </div>
            <div className="receipt-row">
              <span>Base Vehicle Price:</span>
              <span>${msrp.toLocaleString()}</span>
            </div>
            <div className="receipt-row">
              <span>Initial Capital Down:</span>
              <span className="text-emerald">-${downPayment.toLocaleString()}</span>
            </div>
            {tradeIn > 0 && (
              <div className="receipt-row">
                <span>Asset Trade-In Credit:</span>
                <span className="text-emerald">-${tradeIn.toLocaleString()}</span>
              </div>
            )}
            <div className="receipt-row">
              <span>Funding Term:</span>
              <span>{term} Months</span>
            </div>
            <div className="receipt-row">
              <span>Acquisition Pathway:</span>
              <span>{isLease ? 'Imperial Lease' : 'VIP Financing'}</span>
            </div>
            <div className="receipt-row">
              <span>Est. Residual Value:</span>
              <span>${Math.round(msrp * 0.45).toLocaleString()}</span>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-total-section">
            <span className="payment-label">ESTIMATED MONTHLY PAYMENT</span>
            <div className="payment-display">
              <span className="dollar">$</span>
              <span className="amount">{monthlyPayment.toLocaleString()}</span>
              <span className="month">/mo</span>
            </div>
            <span className="tax-disclaimer">*Gold-backed and crypto options available. Excludes VIP local taxes.</span>
          </div>

          <div className="receipt-disclaimer-box">
            <ShieldAlert size={14} className="disclaimer-icon" />
            <p>Mercedes-Benz VIP financing approvals are simulated instantly using high-tier credit credentials. Guarantees 0% friction.</p>
          </div>

          <button 
            className="receipt-checkout-btn"
            onClick={() => onProceedToBooking(monthlyPayment, term, isLease)}
          >
            <span>PROCEED TO RESERVATION</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
