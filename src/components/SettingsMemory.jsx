import React, { useState, useEffect } from 'react';
import { X, Save, Database, ShieldAlert, KeyRound, Sparkles } from 'lucide-react';
import { supabaseService } from '../services/supabaseService';
import { aiService } from '../services/aiService';

export default function SettingsMemory({ isOpen, onClose, onSave }) {
  const [profile, setProfile] = useState({
    name: '',
    collegeTimeStart: '',
    collegeTimeEnd: '',
    preferredSleep: '',
    preferredStudyHours: '',
    dailyGoals: ''
  });

  const [openAiKey, setOpenAiKey] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');

  // Load profile and credentials on mount or open
  useEffect(() => {
    if (isOpen) {
      const loadSettings = async () => {
        const data = await supabaseService.getUserProfile();
        setProfile(data);
        
        // Load local credential copies if set
        setOpenAiKey(import.meta.env.VITE_OPENAI_API_KEY || localStorage.getItem('lifeos_openai_key') || '');
        setSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('lifeos_supabase_url') || '');
        setSupabaseKey(import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem('lifeos_supabase_key') || '');
      };
      loadSettings();
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Save profile settings
    await supabaseService.saveUserProfile(profile);

    // Save custom credential values
    if (openAiKey) localStorage.setItem('lifeos_openai_key', openAiKey);
    else localStorage.removeItem('lifeos_openai_key');

    if (supabaseUrl) localStorage.setItem('lifeos_supabase_url', supabaseUrl);
    else localStorage.removeItem('lifeos_supabase_url');

    if (supabaseKey) localStorage.setItem('lifeos_supabase_key', supabaseKey);
    else localStorage.removeItem('lifeos_supabase_key');

    onSave(profile);
    onClose();
  };

  if (!isOpen) return null;

  const isSupabaseActive = !supabaseService.isFallbackMode();
  const isOpenAiActive = aiService.hasApiKey() || (openAiKey.length > 10 && !openAiKey.startsWith('YOUR_'));

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        
        {/* Panel Header */}
        <div className="settings-panel-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} style={{ color: 'var(--accent-lavender)' }} />
            Student Memory & Settings
          </h3>
          <button 
            id="close-settings-btn"
            className="close-settings-btn" 
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* Configuration Form */}
        <form onSubmit={handleSave}>
          
          {/* Section: Profile Details */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '13px', color: 'var(--accent-violet)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '4px' }}>
              Personal Memory
            </h4>
            
            <div className="form-group">
              <label>Your Name</label>
              <input
                id="settings-name-input"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="e.g. Alex"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>College Start</label>
                <input
                  id="settings-college-start"
                  type="time"
                  name="collegeTimeStart"
                  value={profile.collegeTimeStart}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>College End</label>
                <input
                  id="settings-college-end"
                  type="time"
                  name="collegeTimeEnd"
                  value={profile.collegeTimeEnd}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>Sleep Time</label>
                <input
                  id="settings-sleep-time"
                  type="time"
                  name="preferredSleep"
                  value={profile.preferredSleep}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Study Hours Target</label>
                <input
                  id="settings-study-hours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="12"
                  name="preferredStudyHours"
                  value={profile.preferredStudyHours}
                  onChange={handleChange}
                  placeholder="e.g. 3"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Daily Subjects / Focus Goals</label>
              <textarea
                id="settings-goals"
                name="dailyGoals"
                value={profile.dailyGoals}
                onChange={handleChange}
                rows="2"
                placeholder="e.g. Solve 1 DSA problem, DBMS study, Java revision"
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Separate topics with commas. Used when generating schedules.
              </span>
            </div>
          </div>

          {/* Section: API Credentials */}
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ fontSize: '13px', color: 'var(--accent-lavender)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Integrations & Keys</span>
              <span style={{ display: 'flex', gap: '4px' }}>
                <span className={`api-badge ${isOpenAiActive ? 'active' : 'inactive'}`}>
                  AI: {isOpenAiActive ? 'API' : 'LOCAL'}
                </span>
                <span className={`api-badge ${isSupabaseActive ? 'active' : 'inactive'}`}>
                  DB: {isSupabaseActive ? 'SYNC' : 'LOCAL'}
                </span>
              </span>
            </h4>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <KeyRound size={12} />
                OpenAI API Key
              </label>
              <input
                id="settings-openai-key"
                type="password"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                placeholder="sk-..."
              />
            </div>

            <div className="form-group" style={{ marginBottom: '6px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Database size={12} />
                Supabase URL & Key (Optional)
              </label>
              <input
                id="settings-supabase-url"
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                style={{ marginBottom: '8px' }}
              />
              <input
                id="settings-supabase-key"
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="Anon public key..."
              />
            </div>
            
            {!isOpenAiActive && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.15)', borderRadius: '8px', padding: '10px', marginTop: '12px' }}>
                <ShieldAlert size={18} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <p style={{ fontSize: '11px', color: 'var(--accent-amber)', lineHeight: '1.4' }}>
                  No OpenAI Key provided. Running in <strong>Local Smart AI Mode</strong>. Speaks transcripts will be parsed instantly using local regex rules.
                </p>
              </div>
            )}
          </div>

          {/* Submit Action */}
          <button 
            id="save-settings-btn"
            type="submit" 
            className="save-settings-btn"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Save size={18} />
            Save Profile & Credentials
          </button>
        </form>

      </div>
    </div>
  );
}
