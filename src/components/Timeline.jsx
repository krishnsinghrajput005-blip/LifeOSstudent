import React from 'react';
import { 
  BookOpen, 
  Laptop, 
  Coffee, 
  Moon, 
  Utensils, 
  Clock, 
  Check, 
  Calendar,
  Smile
} from 'lucide-react';

// Category mapping helper for custom icons and classes
const getCategoryDetails = (category, taskName) => {
  const cat = (category || 'routine').toLowerCase();
  
  switch (cat) {
    case 'college':
      return {
        icon: <BookOpen size={16} />,
        className: 'cat-college',
        emoji: '🏫'
      };
    case 'study':
      return {
        icon: <Laptop size={16} />,
        className: 'cat-study',
        emoji: '💻'
      };
    case 'break':
      return {
        icon: <Coffee size={16} />,
        className: 'cat-break',
        emoji: '☕'
      };
    case 'sleep':
      return {
        icon: <Moon size={16} />,
        className: 'cat-sleep',
        emoji: '🌙'
      };
    case 'meal':
      return {
        icon: <Utensils size={16} />,
        className: 'cat-meal',
        emoji: '🍕'
      };
    default:
      // Try parsing from task name if category is general routine
      const text = (taskName || '').toLowerCase();
      if (text.includes('breakfast') || text.includes('lunch') || text.includes('dinner') || text.includes('eat') || text.includes('meal')) {
        return { icon: <Utensils size={16} />, className: 'cat-meal', emoji: '🍽️' };
      }
      if (text.includes('sleep') || text.includes('bed') || text.includes('night') || text.includes('rest')) {
        return { icon: <Moon size={16} />, className: 'cat-sleep', emoji: '🛌' };
      }
      if (text.includes('study') || text.includes('learn') || text.includes('code') || text.includes('dsa') || text.includes('dbms')) {
        return { icon: <Laptop size={16} />, className: 'cat-study', emoji: '📚' };
      }
      if (text.includes('break') || text.includes('walk') || text.includes('relax') || text.includes('game')) {
        return { icon: <Coffee size={16} />, className: 'cat-break', emoji: '🎮' };
      }
      
      return {
        icon: <Clock size={16} />,
        className: 'cat-routine',
        emoji: '⏰'
      };
  }
};

// Formats 24h format to nice readable AM/PM format
const formatTimeAMPM = (time24) => {
  if (!time24) return '';
  const [hoursStr, minutesStr] = time24.split(':');
  let hours = parseInt(hoursStr);
  const minutes = minutesStr || '00';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  return `${hours}:${minutes} ${ampm}`;
};

// Formats duration minutes into nice readable format
const formatDuration = (mins) => {
  if (!mins) return '';
  if (mins >= 60) {
    const hrs = (mins / 60).toFixed(1).replace('.0', '');
    return `${hrs} ${parseFloat(hrs) === 1 ? 'hr' : 'hrs'}`;
  }
  return `${mins} mins`;
};

export default function Timeline({ schedule, onToggleTask }) {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
        <Calendar size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px', opacity: 0.5 }} />
        <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>No day plan generated yet</h4>
        <p style={{ fontSize: '13px', lineHeight: 1.4 }}>
          Tap the microphone or type below to tell the AI how you want your day to look!
        </p>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: '20px' }}>
      <div className="timeline-section-title">
        <span>Today's Timeline</span>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
          {schedule.length} elements
        </span>
      </div>

      <div className="timeline-container">
        {schedule.map((item) => {
          const { icon, className, emoji } = getCategoryDetails(item.category, item.task);
          const isCompleted = !!item.completed;

          return (
            <div 
              key={item.id} 
              id={`timeline-item-${item.id}`}
              className={`timeline-item ${isCompleted ? 'completed' : 'active'}`}
            >
              {/* Vertical line connector bullet */}
              <div className="timeline-dot"></div>

              {/* Interactive card content */}
              <div 
                className="timeline-card"
                onClick={() => onToggleTask(item.id, !isCompleted)}
              >
                <div className="timeline-card-left">
                  {/* Category circular icon box */}
                  <div className={`timeline-icon-box ${className}`} title={item.category}>
                    {icon}
                  </div>
                  
                  {/* Task details */}
                  <div className="timeline-info">
                    <h5 style={{ color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      <span style={{ marginRight: '6px' }}>{emoji}</span>
                      {item.task}
                    </h5>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="timeline-time-badge">
                        {formatTimeAMPM(item.start_time)} — {formatTimeAMPM(item.end_time)}
                      </span>
                      {item.estimated_minutes && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          • {formatDuration(item.estimated_minutes)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Styled Checkbox */}
                <div 
                  id={`checkbox-${item.id}`}
                  className="timeline-checkbox"
                >
                  <Check />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
