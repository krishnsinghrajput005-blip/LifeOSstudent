import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import ShowroomCanvas from './components/ShowroomCanvas';
import HeroSection from './components/HeroSection';
import ConfiguratorPanel from './components/ConfiguratorPanel';
import DealershipShowcase from './components/DealershipShowcase';
import DealSimulator from './components/DealSimulator';
import VIPBooking from './components/VIPBooking';

export default function App() {
  // 3D Car & Configurator State
  const [carColor, setCarColor] = useState('#c0c0c0'); // Classic Silver Arrow default
  const [headlightsOn, setHeadlightsOn] = useState(false);
  const [underglowOn, setUnderglowOn] = useState(true);
  const [doorsOpen, setDoorsOpen] = useState(false);

  // Scroller tracking
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  // Dealership/Financial State
  const [carMSRP, setCarMSRP] = useState(220000);
  const [carName, setCarName] = useState('Mercedes-AMG SLS Coupe');
  const [estimatedPayment, setEstimatedPayment] = useState(0);
  const [term, setTerm] = useState(36);
  const [isLease, setIsLease] = useState(true);

  // Web Audio Synth State
  const [engineSoundOn, setEngineSoundOn] = useState(false);
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const osc2Ref = useRef(null);
  const gainNodeRef = useRef(null);
  const lfoRef = useRef(null);

  // 1. Setup Scroll-driven triggers
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const height = window.innerHeight;
      const totalHeight = document.documentElement.scrollHeight - height;
      
      // Calculate progress
      const progress = totalHeight > 0 ? scrollY / totalHeight : 0;
      setScrollProgress(progress);

      // Determine active section index based on current scroll position
      const secIdx = Math.round(scrollY / height);
      const boundedIdx = Math.max(0, Math.min(3, secIdx));
      setActiveSection(boundedIdx);

      // Auto-open doors when parked in inventory/showcase section
      if (boundedIdx === 2) {
        setDoorsOpen(true);
      } else {
        setDoorsOpen(false);
      }

      // Slightly increase motor frequency based on scroll-speed
      adjustEnginePitchForSpeed(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [engineSoundOn]);

  // 2. Web Audio Synthesizer (Zero-Network-Asset Engine Rumble)
  const startEngine = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.resume();
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // Base oscillators for cylinders rumble
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(32, ctx.currentTime); // Deep hum

      osc2.type = 'square';
      osc2.frequency.setValueAtTime(64, ctx.currentTime); // Harmonic

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(120, ctx.currentTime); // Warm filter

      gain.gain.setValueAtTime(0.06, ctx.currentTime); // Low baseline volume

      // LFO to simulate cylinder firing vibrations
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(8, ctx.currentTime); // 8Hz vibration
      lfoGain.gain.setValueAtTime(1.5, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfoGain.connect(osc2.frequency);

      // Connections
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc2.start();
      lfo.start();

      oscRef.current = osc;
      osc2Ref.current = osc2;
      gainNodeRef.current = gain;
      lfoRef.current = lfo;

    } catch (e) {
      console.warn('Web Audio API not supported on this client browser.', e);
    }
  };

  const toggleEngineSound = () => {
    if (!engineSoundOn) {
      startEngine();
      setEngineSoundOn(true);
      if (audioCtxRef.current) {
        audioCtxRef.current.resume();
      }
    } else {
      setEngineSoundOn(false);
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend();
      }
    }
  };

  // Rev engine pitch (triggered on color selection or booking submit)
  const revEngine = () => {
    if (!engineSoundOn || !audioCtxRef.current || !oscRef.current) return;

    const ctx = audioCtxRef.current;
    const osc = oscRef.current;
    const osc2 = osc2Ref.current;
    const gain = gainNodeRef.current;
    const now = ctx.currentTime;

    try {
      // Ramp up
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(osc.frequency.value, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.22); // High V12 rev

      osc2.frequency.cancelScheduledValues(now);
      osc2.frequency.setValueAtTime(osc2.frequency.value, now);
      osc2.frequency.exponentialRampToValueAtTime(240, now + 0.22);

      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.18); // Volume boost

      // Ramp down back to idle hum
      osc.frequency.exponentialRampToValueAtTime(32, now + 1.2);
      osc2.frequency.exponentialRampToValueAtTime(64, now + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 1.2);
    } catch (err) {
      console.warn('Pitch ramp failed', err);
    }
  };

  // Increase hum pitch slightly based on page scroll speed to simulate acceleration
  const adjustEnginePitchForSpeed = (progress) => {
    if (!engineSoundOn || !audioCtxRef.current || !oscRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = oscRef.current;
    const osc2 = osc2Ref.current;
    const now = ctx.currentTime;

    // Map scroll progress to subtle engine pitch (32Hz idle to 60Hz cruise)
    const targetFreq1 = 32 + (progress * 28);
    const targetFreq2 = 64 + (progress * 56);

    try {
      osc.frequency.setTargetAtTime(targetFreq1, now, 0.2);
      osc2.frequency.setTargetAtTime(targetFreq2, now, 0.2);
    } catch (e) {}
  };

  // 3. Selection callbacks from Inventory Cards
  const handleSelectCar = (msrpValue, colorHex, nameString) => {
    setCarMSRP(msrpValue);
    setCarColor(colorHex);
    setCarName(nameString);
    
    // Rev engine to celebrate model swap
    revEngine();

    // Scroll to Configurator
    const configuratorSection = document.getElementById('section-1');
    if (configuratorSection) {
      configuratorSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 4. Booking callbacks
  const handleProceedToBooking = (payment, months, leaseBool) => {
    setEstimatedPayment(payment);
    setTerm(months);
    setIsLease(leaseBool);

    // Scroll to VIP Booking section
    const bookingSection = document.getElementById('section-3');
    if (bookingSection) {
      bookingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="sovereign-app">
      {/* 3D Canvas Background fixed to screen */}
      <ShowroomCanvas
        carColor={carColor}
        headlightsOn={headlightsOn}
        underglowOn={underglowOn}
        doorsOpen={doorsOpen}
        scrollProgress={scrollProgress}
        activeSection={activeSection}
      />

      {/* Floating Navbar */}
      <Navbar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        engineSoundOn={engineSoundOn}
        toggleEngineSound={toggleEngineSound}
      />

      {/* Scrollable HUD Container */}
      <div className="scroll-hud">
        
        {/* Section 0: Hero Landing */}
        <section id="section-0" className="hud-section active-overlay">
          <HeroSection 
            onStartConfiguring={() => {
              const element = document.getElementById('section-1');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </section>

        {/* Section 1: Configurator Studio */}
        <section id="section-1" className="hud-section">
          <div className="config-overlay-grid">
            <div className="config-spacer" />
            <ConfiguratorPanel
              carColor={carColor}
              setCarColor={setCarColor}
              headlightsOn={headlightsOn}
              setHeadlightsOn={setHeadlightsOn}
              underglowOn={underglowOn}
              setUnderglowOn={setUnderglowOn}
              doorsOpen={doorsOpen}
              setDoorsOpen={setDoorsOpen}
              revEngine={revEngine}
            />
          </div>
        </section>

        {/* Section 2: Showroom Showcase */}
        <section id="section-2" className="hud-section">
          <div className="showcase-overlay-wrapper">
            <DealershipShowcase
              onSelectCar={handleSelectCar}
              currentCarColor={carColor}
            />
          </div>
        </section>

        {/* Section 3: Financing & Reservation Booking */}
        <section id="section-3" className="hud-section">
          <div className="deal-split-overlay">
            <DealSimulator
              carMSRP={carMSRP}
              carName={carName}
              onProceedToBooking={handleProceedToBooking}
            />
            
            <VIPBooking
              carName={carName}
              carColor={carColor}
              estimatedPayment={estimatedPayment}
              term={term}
              isLease={isLease}
              triggerCelebration={revEngine}
            />
          </div>
        </section>

      </div>
    </div>
  );
}
