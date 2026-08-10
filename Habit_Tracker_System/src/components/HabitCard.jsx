import React from 'react';
import {
  Flame,
  Check,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  PauseCircle,
  Archive,
  Edit2,
  Trash2,
  HeartPulse,
  Target,
  Sparkles,
  BookOpen,
  DollarSign,
  Smile,
  Zap
} from 'lucide-react';
import { getPastDateStr, getTodayDateStr } from '../services/api';

export const HabitCard = ({ habit, onEdit, onDelete, onStatusChange, onToggleDate }) => {
  const {
    id,
    title,
    description,
    category,
    frequency,
    timeOfDay,
    priority,
    targetDaysPerWeek = 7,
    currentStreak = 0,
    bestStreak = 0,
    completedDates = [],
    color = '#10b981',
    status = 'Active'
  } = habit;

  const todayStr = getTodayDateStr();
  const isCompletedToday = completedDates.includes(todayStr);

  // Generate 7-day pill timeline (last 6 days + today)
  const last7Days = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const dStr = getPastDateStr(daysAgo);
    const d = new Date(dStr + 'T00:00:00');
    const dayLabel = daysAgo === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const dateNum = d.getDate();
    const isCompleted = completedDates.includes(dStr);
    const isToday = daysAgo === 0;

    return {
      dateStr: dStr,
      dayLabel,
      dateNum,
      isCompleted,
      isToday
    };
  });

  // Calculate 7-day completion count
  const completedInLast7 = last7Days.filter((d) => d.isCompleted).length;
  const progressPercent = Math.min(100, Math.round((completedInLast7 / targetDaysPerWeek) * 100));

  // Category Icon Map
  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'Health & Fitness': return <HeartPulse size={18} />;
      case 'Productivity': return <Target size={18} />;
      case 'Mindfulness': return <Sparkles size={18} />;
      case 'Learning': return <BookOpen size={18} />;
      case 'Finance': return <DollarSign size={18} />;
      default: return <Smile size={18} />;
    }
  };

  const statusClass = `status-badge status-${status.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  return (
    <div className={`habit-card ${isCompletedToday ? 'habit-completed-today' : ''}`}>
      {/* Top Bar: Icon, Title, Streak & Status */}
      <div className="card-top-bar">
        <div className="habit-header-left">
          <div className="habit-category-avatar" style={{ backgroundColor: `${color}18`, color }}>
            {getCategoryIcon(category)}
          </div>
          <div className="habit-title-box">
            <div className="habit-title-row">
              <h3 className="habit-card-title">{title}</h3>
              <span className={`priority-badge priority-${priority.toLowerCase()}`}>
                {priority}
              </span>
            </div>
            <div className="habit-meta-tags-row">
              <span className="category-tag" style={{ color }}>{category}</span>
              <span className="meta-separator">•</span>
              <span className="meta-time-tag">
                <Clock size={12} /> {timeOfDay}
              </span>
              <span className="meta-separator">•</span>
              <span className="frequency-tag">{frequency}</span>
            </div>
          </div>
        </div>

        {/* Streak Flame Pill */}
        <div className="streak-flame-pill" title={`Current streak: ${currentStreak} days | Best: ${bestStreak} days`}>
          <Flame size={16} className={`flame-icon ${currentStreak > 0 ? 'flame-active animate-flicker' : ''}`} />
          <div className="streak-numbers">
            <span className="streak-current">{currentStreak}d</span>
            <span className="streak-best">Best: {bestStreak}d</span>
          </div>
        </div>
      </div>

      {/* Description Snippet */}
      {description && (
        <p className="habit-description">{description}</p>
      )}

      {/* 7-Day Interactive Day Toggles Row */}
      <div className="weekly-tracker-section">
        <div className="tracker-header-row">
          <span className="tracker-label">Last 7 Days (Click to Complete):</span>
          <span className="tracker-ratio">
            {completedInLast7} / {targetDaysPerWeek} days completed
          </span>
        </div>

        <div className="days-pills-row">
          {last7Days.map((day) => (
            <button
              key={day.dateStr}
              type="button"
              onClick={() => onToggleDate(id, day.dateStr)}
              className={`day-toggle-pill ${day.isCompleted ? 'day-done' : ''} ${day.isToday ? 'day-is-today' : ''}`}
              title={`${day.dayLabel} (${day.dateStr}) - ${day.isCompleted ? 'Completed' : 'Not completed'}`}
              aria-label={`Toggle habit for ${day.dayLabel}`}
            >
              <span className="day-name">{day.dayLabel}</span>
              <div className="day-check-circle" style={day.isCompleted ? { backgroundColor: color } : {}}>
                {day.isCompleted ? <Check size={13} className="text-white" /> : day.dateNum}
              </div>
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="habit-progress-track">
          <div
            className="habit-progress-fill"
            style={{ width: `${progressPercent}%`, backgroundColor: color }}
          ></div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="card-actions-footer">
        <div className="status-selector-wrapper">
          <label htmlFor={`status-${id}`} className="sr-only">Change Status</label>
          <select
            id={`status-${id}`}
            value={status}
            onChange={(e) => onStatusChange(id, e.target.value)}
            className="status-select-input"
          >
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="btn-group-actions">
          <button
            type="button"
            className="action-btn action-edit"
            onClick={() => onEdit(habit)}
            title="Edit Habit"
            aria-label="Edit Habit"
          >
            <Edit2 size={15} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="action-btn action-delete"
            onClick={() => onDelete(id)}
            title="Delete Habit"
            aria-label="Delete Habit"
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HabitCard;
