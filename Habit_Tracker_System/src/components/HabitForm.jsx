import React, { useState, useEffect } from 'react';
import {
  Flame,
  Edit3,
  Calendar,
  Clock,
  Target,
  AlertCircle,
  CheckCircle2,
  X,
  Sparkles,
  HeartPulse,
  BookOpen,
  DollarSign,
  Smile,
  Palette
} from 'lucide-react';
import {
  CATEGORIES,
  FREQUENCIES,
  TIMES_OF_DAY,
  PRIORITIES
} from '../services/api';

const COLOR_PALETTE = [
  '#10b981', // Emerald
  '#6366f1', // Indigo
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#ec4899', // Pink
  '#14b8a6'  // Teal
];

export const HabitForm = ({
  onSubmit,
  onCancel,
  initialData = null,
  isSubmitting = false
}) => {
  const isEditing = Boolean(initialData && initialData.id);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Health & Fitness',
    frequency: 'Daily',
    timeOfDay: 'Morning',
    priority: 'High',
    targetDaysPerWeek: 7,
    color: '#10b981',
    status: 'Active'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        targetDaysPerWeek: Number(initialData.targetDaysPerWeek) || 7
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Habit title is required.';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required.';
    }

    if (Number(formData.targetDaysPerWeek) < 1 || Number(formData.targetDaysPerWeek) > 7) {
      newErrors.targetDaysPerWeek = 'Target days must be between 1 and 7.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      targetDaysPerWeek: Number(formData.targetDaysPerWeek)
    };

    onSubmit(payload);
  };

  return (
    <div className="habit-form-wrapper">
      <div className="form-card-header">
        <div className="form-header-title">
          {isEditing ? (
            <Edit3 className="header-icon text-emerald" size={24} />
          ) : (
            <Flame className="header-icon text-emerald" size={24} />
          )}
          <div>
            <h2 className="form-title">
              {isEditing ? 'Modify Habit Routine' : 'Build a New Habit'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? `Updating routine for "${initialData.title}" (${initialData.id})`
                : 'Set your frequency, target schedule, and build an unbreakable daily streak.'}
            </p>
          </div>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-close-modal" aria-label="Close">
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="habit-form" noValidate>
        {/* Section 1: Habit Definition */}
        <div className="form-section">
          <div className="section-title-row">
            <Target size={16} className="section-icon" />
            <span className="section-title">1. Habit Identity & Purpose</span>
          </div>

          <div className="form-grid">
            {/* Title */}
            <div className="form-group full-width">
              <label htmlFor="title" className="form-label required">
                Habit Title
              </label>
              <div className="input-with-icon">
                <Flame size={17} className="input-icon" />
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Daily 5km Morning Run, Read 30 Pages, Deep Work"
                  className={`form-input ${errors.title ? 'input-error' : ''}`}
                />
              </div>
              {errors.title && (
                <span className="error-text">
                  <AlertCircle size={12} /> {errors.title}
                </span>
              )}
            </div>

            {/* Category */}
            <div className="form-group">
              <label htmlFor="category" className="form-label required">
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-select"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="form-group">
              <label htmlFor="priority" className="form-label required">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="form-select"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p} Priority
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Frequency & Timing */}
        <div className="form-section">
          <div className="section-title-row">
            <Calendar size={16} className="section-icon" />
            <span className="section-title">2. Frequency & Target Schedule</span>
          </div>

          <div className="form-grid">
            {/* Frequency */}
            <div className="form-group">
              <label htmlFor="frequency" className="form-label required">
                Cadence / Frequency
              </label>
              <select
                id="frequency"
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
                className="form-select"
              >
                {FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>

            {/* Time of Day */}
            <div className="form-group">
              <label htmlFor="timeOfDay" className="form-label required">
                Time of Day
              </label>
              <select
                id="timeOfDay"
                name="timeOfDay"
                value={formData.timeOfDay}
                onChange={handleChange}
                className="form-select"
              >
                {TIMES_OF_DAY.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Days Per Week */}
            <div className="form-group">
              <label htmlFor="targetDaysPerWeek" className="form-label required">
                Target Days Per Week: <strong>{formData.targetDaysPerWeek} Days</strong>
              </label>
              <input
                type="range"
                id="targetDaysPerWeek"
                name="targetDaysPerWeek"
                min="1"
                max="7"
                value={formData.targetDaysPerWeek}
                onChange={handleChange}
                className="form-range-slider"
              />
            </div>

            {/* Color Accent Picker */}
            <div className="form-group">
              <label className="form-label">Theme Color Accent</label>
              <div className="color-palette-picker">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, color: c }))}
                    className={`color-swatch-btn ${formData.color === c ? 'swatch-active' : ''}`}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Motivation & Notes */}
        <div className="form-section">
          <div className="section-title-row">
            <Sparkles size={16} className="section-icon" />
            <span className="section-title">3. Motivation & Why</span>
          </div>

          <div className="form-group full-width">
            <label htmlFor="description" className="form-label">
              Reason / Daily Motivation Note
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              value={formData.description}
              onChange={handleChange}
              placeholder="Why does this habit matter to you? How does it improve your life?"
              className="form-textarea"
            ></textarea>
          </div>

          {/* Status if editing */}
          {isEditing && (
            <div className="flags-row">
              <div className="form-group inline-status-group">
                <label htmlFor="status" className="form-label">
                  Habit Status:
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select inline-select"
                >
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Form Actions Footer */}
        <div className="form-actions-bar">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            id="submit-habit-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                <span>Saving Routine...</span>
              </>
            ) : isEditing ? (
              <>
                <CheckCircle2 size={18} />
                <span>Update Habit</span>
              </>
            ) : (
              <>
                <Flame size={18} />
                <span>Start Habit Streak</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HabitForm;
