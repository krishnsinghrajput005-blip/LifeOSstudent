import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Sparkles, Send, Keyboard } from 'lucide-react';

export default function VoiceInput({ onProcessPlan, isProcessing }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [manualText, setManualText] = useState('');
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check speech recognition compatibility
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setTranscript('');
      };

      rec.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        const currentText = finalTranscript || interimTranscript;
        setTranscript(currentText);
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser. Try Chrome or Edge, or use the Text Input option below.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      if (transcript.trim()) {
        handleGenerate(transcript);
      }
    } else {
      setTranscript('');
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleGenerate = (textToSend) => {
    if (!textToSend || textToSend.trim() === '') return;
    onProcessPlan(textToSend);
  };

  // Pre-configured mock voice inputs for easy testing
  const mockSuggestions = [
    "Today I have college from 9 AM to 5 PM. I need to solve one DSA problem, study DBMS for one hour, revise Java for 30 minutes, and sleep by 11 PM.",
    "College is 10 AM to 4 PM. Study DSA for 2 hours, revise DBMS for 45 minutes, dinner at 8 PM, and bed by 10:30 PM."
  ];

  return (
    <div className="card" style={{ paddingBottom: '24px' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sparkles size={18} style={{ color: 'var(--accent-lavender)' }} />
        AI Day Planner
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        
        {/* Pulsating Microphone Controller */}
        <div className={`mic-button-wrapper ${isListening ? 'listening' : ''}`}>
          <div className="mic-pulse-ring"></div>
          <button 
            id="mic-btn"
            className="mic-button" 
            onClick={toggleListening}
            disabled={isProcessing}
            title={isListening ? "Stop listening and build plan" : "Start speaking today's plan"}
          >
            {isListening ? <MicOff size={28} /> : <Mic size={28} />}
          </button>
        </div>

        <p className="speech-instructions">
          {isListening 
            ? "Speaking... Tap mic again to compile day plan" 
            : isProcessing 
              ? "AI is modeling your schedule..." 
              : "Tap mic & tell AI about your day"}
          {isProcessing && (
            <span className="pulse-loader">
              <span></span><span></span><span></span>
            </span>
          )}
        </p>

        {/* Live Transcript Box */}
        {transcript && (
          <div id="live-transcript" className="speech-live-text glowing-text">
            "{transcript}"
          </div>
        )}

        {/* Suggestion Shortcuts */}
        {!isListening && !isProcessing && (
          <div style={{ width: '100%', marginTop: '4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
              Quick Try:
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {mockSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  id={`mock-suggest-${idx}`}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: 'var(--text-secondary)',
                    fontSize: '12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    lineHeight: '1.4'
                  }}
                  onClick={() => {
                    setTranscript(suggestion);
                    handleGenerate(suggestion);
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent-violet)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Manual Input Toggle */}
        <button
          id="keyboard-toggle-btn"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            marginTop: '4px'
          }}
          onClick={() => setShowTextInput(!showTextInput)}
        >
          <Keyboard size={14} />
          {showTextInput ? "Hide keyboard entry" : "Or type text description"}
        </button>

        {showTextInput && (
          <div style={{ width: '100%', display: 'flex', gap: '8px', marginTop: '4px', animation: 'fadeIn 0.2s ease' }}>
            <input
              id="keyboard-input"
              type="text"
              placeholder="e.g. College 9-5. DSA 1 hr, Java 30 mins..."
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                padding: '8px 12px',
                color: 'white',
                fontSize: '13px',
                outline: 'none'
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleGenerate(manualText);
                  setManualText('');
                }
              }}
            />
            <button
              id="keyboard-submit-btn"
              onClick={() => {
                handleGenerate(manualText);
                setManualText('');
              }}
              style={{
                background: 'var(--accent-violet)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                width: 36,
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <Send size={16} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
