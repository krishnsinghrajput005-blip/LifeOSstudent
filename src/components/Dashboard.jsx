import React from 'react';
import { Settings, CheckCircle2, Circle, Trophy } from 'lucide-react';

export default function Dashboard({ schedule, userName, onOpenSettings }) {
  // Calculate stats
  const totalTasks = schedule ? schedule.length : 0;
  const completedTasks = schedule ? schedule.filter(t => t.completed).length : 0;
  const pendingTasks = totalTasks - completedTasks;
  
  // Calculate completion percentage score
  const score = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // SVG circle progress calculation
  // Radius is 26. Circumference is 2 * Math.PI * 26 = ~163.36
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Generate dynamic greeting based on current local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div style={{ marginBottom: '24px' }}>
      
      {/* Greeting Header */}
      <div className="dashboard-header">
        <div className="greeting-section">
          <h2>{getGreeting()}, {userName || 'Student'}!</h2>
          <p>Let's map out a productive day.</p>
        </div>
        <button 
          id="settings-btn"
          className="settings-toggle-btn" 
          onClick={onOpenSettings}
          title="Customize User Memory & Preferences"
        >
          <Settings size={20} />
        </button>
      </div>

      {/* Main Score Banner Card */}
      <div className="card score-widget">
        <div className="radial-progress">
          <svg viewBox="0 0 64 64">
            {/* Background circle */}
            <circle
              className="bg-circle"
              cx="32"
              cy="32"
              r={radius}
            />
            {/* Animated progress indicator */}
            <circle
              className="progress-circle"
              cx="32"
              cy="32"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="score-text">{score}%</span>
        </div>

        <div style={{ flex: 1 }}>
          <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Trophy size={14} style={{ color: 'var(--accent-amber)' }} />
            Daily Productivity Score
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.3' }}>
            {score === 100 
              ? "Flawless day! You completed all scheduled activities!" 
              : score >= 70 
                ? "Great progress! Keep knocking out those tasks." 
                : score >= 40 
                  ? "Steady progress. Focus on your study blocks." 
                  : totalTasks === 0 
                    ? "Your day is a blank slate. Tap mic to plan!" 
                    : "Plan generated. Complete your first task!"}
          </p>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-item-icon completed">
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-details">
            <h4 id="completed-count">{completedTasks}</h4>
            <p>Completed</p>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-item-icon pending">
            <Circle size={20} />
          </div>
          <div className="stat-details">
            <h4 id="pending-count">{pendingTasks}</h4>
            <p>Remaining</p>
          </div>
        </div>
      </div>

    </div>
  );
}
