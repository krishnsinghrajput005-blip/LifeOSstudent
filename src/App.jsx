import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Timeline from './components/Timeline';
import VoiceInput from './components/VoiceInput';
import SettingsMemory from './components/SettingsMemory';
import { supabaseService } from './services/supabaseService';
import { aiService } from './services/aiService';

export default function App() {
  const [schedule, setSchedule] = useState([]);
  const [profile, setProfile] = useState({ name: 'Alex' });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [systemTime, setSystemTime] = useState('');

  // 1. Initial mounting setup
  useEffect(() => {
    // Load student profile and current schedule
    const loadInitialData = async () => {
      try {
        const userProfile = await supabaseService.getUserProfile();
        setProfile(userProfile);
        
        const userSchedule = await supabaseService.getSchedule();
        setSchedule(userSchedule);
      } catch (err) {
        console.error('Error loading initial data:', err);
      }
    };
    loadInitialData();

    // 2. Real-time Status Bar Clock
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const minutesStr = String(minutes).padStart(2, '0');
      
      // We will show it in 12h format or 24h format. Let's do 12h format for student familiarity
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 should be 12
      setSystemTime(`${hours}:${minutesStr} ${ampm}`);
    };
    
    updateClock();
    const timer = setInterval(updateClock, 30000); // update every 30 seconds
    return () => clearInterval(timer);
  }, []);

  // 3. Trigger speech/text day planner compilation
  const handleProcessPlan = async (rawText) => {
    setIsProcessing(true);
    try {
      const generatedPlan = await aiService.generateSchedule(rawText, profile);
      console.log('LifeOS Student App: Final schedule object sent to Timeline.jsx:', generatedPlan);
      if (generatedPlan && generatedPlan.length > 0) {
        const saved = await supabaseService.saveSchedule(generatedPlan);
        setSchedule(saved);
      }
    } catch (err) {
      console.error('Failed to compile speech plan:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. Toggle task completions
  const handleToggleTask = async (taskId, completed) => {
    try {
      const updated = await supabaseService.toggleTaskCompletion(taskId, completed);
      setSchedule(updated);
    } catch (err) {
      console.error('Failed to toggle completion:', err);
    }
  };

  // 5. Handle updates from Settings Panel
  const handleSaveProfile = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  return (
    <div className="app-container">
      {/* Device Presentation Wrapper */}
      <div className="phone-frame">
        
        {/* Virtual Camera Cutout */}
        <div className="phone-notch"></div>

        {/* System Status Bar */}
        <div className="phone-status-bar">
          <span>{systemTime}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Signal size={14} style={{ opacity: 0.8 }} />
            <Wifi size={14} style={{ opacity: 0.8 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <Battery size={16} style={{ opacity: 0.8 }} />
              <span style={{ fontSize: '10px', fontWeight: 'bold' }}>88%</span>
            </div>
          </div>
        </div>

        {/* Scrollable Mobile screen layout */}
        <div className="phone-content">
          
          {/* Main Dashboard Widget */}
          <Dashboard 
            schedule={schedule} 
            userName={profile.name} 
            onOpenSettings={() => setIsSettingsOpen(true)} 
          />

          {/* Timeline View */}
          <Timeline 
            schedule={schedule} 
            onToggleTask={handleToggleTask} 
          />

        </div>

        {/* Speech Microphone Input & suggestion controller */}
        <div className="speech-dock">
          <VoiceInput 
            onProcessPlan={handleProcessPlan} 
            isProcessing={isProcessing} 
          />
        </div>

        {/* Android Virtual Nav pill */}
        <div 
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '120px',
            height: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.25)',
            borderRadius: '10px',
            zIndex: 105,
            pointerEvents: 'none'
          }}
        ></div>

        {/* User Configuration Slide Panel */}
        <SettingsMemory 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)} 
          onSave={handleSaveProfile} 
        />

      </div>
    </div>
  );
}
