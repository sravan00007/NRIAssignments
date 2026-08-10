import React, { useState, useMemo } from 'react';
import {
  Search,
  Flame,
  CheckCircle2,
  Calendar,
  Award,
  PlusCircle,
  RefreshCw,
  XCircle,
  HeartPulse,
  Target,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import HabitCard from './HabitCard';
import Loader from './Loader';
import { getTodayDateStr } from '../services/api';

export const HabitList = ({
  habits = [],
  categories = [],
  frequencies = [],
  priorities = [],
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleDate,
  onOpenHabitModal,
  onResetDemoData
}) => {
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedFrequency, setSelectedFrequency] = useState('ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const todayStr = getTodayDateStr();

  // Compute live KPIs
  const stats = useMemo(() => {
    const total = habits.length;
    const active = habits.filter((h) => h.status === 'Active').length;
    const paused = habits.filter((h) => h.status === 'Paused').length;
    const completed = habits.filter((h) => h.status === 'Completed').length;
    const archived = habits.filter((h) => h.status === 'Archived').length;

    const completedToday = habits.filter(
      (h) => h.status === 'Active' && Array.isArray(h.completedDates) && h.completedDates.includes(todayStr)
    ).length;

    const rateToday = active > 0 ? Math.round((completedToday / active) * 100) : 0;
    const longestStreak = habits.reduce((max, h) => Math.max(max, h.bestStreak || 0, h.currentStreak || 0), 0);

    return { total, active, paused, completed, archived, completedToday, rateToday, longestStreak };
  }, [habits, todayStr]);

  // Multi-criteria filter & search logic
  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesTitle = (h.title || '').toLowerCase().includes(q);
        const matchesDesc = (h.description || '').toLowerCase().includes(q);
        const matchesCat = (h.category || '').toLowerCase().includes(q);
        const matchesId = (h.id || '').toLowerCase().includes(q);

        if (!matchesTitle && !matchesDesc && !matchesCat && !matchesId) {
          return false;
        }
      }

      // 2. Category
      if (selectedCategory !== 'ALL' && h.category !== selectedCategory) {
        return false;
      }

      // 3. Frequency
      if (selectedFrequency !== 'ALL' && h.frequency !== selectedFrequency) {
        return false;
      }

      // 4. Priority
      if (selectedPriority !== 'ALL' && h.priority !== selectedPriority) {
        return false;
      }

      // 5. Status
      if (selectedStatus !== 'ALL' && h.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [habits, searchTerm, selectedCategory, selectedFrequency, selectedPriority, selectedStatus]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSelectedFrequency('ALL');
    setSelectedPriority('ALL');
    setSelectedStatus('ALL');
  };

  const isFiltered =
    searchTerm !== '' ||
    selectedCategory !== 'ALL' ||
    selectedFrequency !== 'ALL' ||
    selectedPriority !== 'ALL' ||
    selectedStatus !== 'ALL';

  return (
    <div className="habit-list-section">
      {/* Live Streak & Completion KPI Dashboard */}
      <div className="stats-kpi-grid">
        <div className="stat-card stat-total" onClick={() => setSelectedStatus('ALL')}>
          <div className="stat-icon-wrapper bg-emerald-subtle text-emerald">
            <Target size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Active Habits</span>
            <span className="stat-number">{stats.active}</span>
          </div>
        </div>

        <div className="stat-card stat-completed-today">
          <div className="stat-icon-wrapper bg-sky-subtle text-sky">
            <CheckCircle2 size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Completed Today</span>
            <span className="stat-number">{stats.completedToday} / {stats.active}</span>
          </div>
        </div>

        <div className="stat-card stat-rate">
          <div className="stat-icon-wrapper bg-indigo-subtle text-indigo">
            <TrendingUp size={22} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Today's Progress</span>
            <span className="stat-number">{stats.rateToday}%</span>
          </div>
        </div>

        <div className="stat-card stat-longest-streak">
          <div className="stat-icon-wrapper bg-amber-subtle text-amber">
            <Flame size={22} className="animate-flicker" />
          </div>
          <div className="stat-content">
            <span className="stat-label">Best Active Streak</span>
            <span className="stat-number">{stats.longestStreak} Days 🔥</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Select Dropdowns */}
      <div className="directory-control-bar">
        {/* Search */}
        <div className="search-box-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search habits by title, purpose, or category..."
            className="search-input-field"
            id="search-habits-input"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="search-clear-btn"
              aria-label="Clear search"
            >
              <XCircle size={16} />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="filter-dropdowns-group">
          {/* Category Filter */}
          <div className="select-wrapper">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="control-select"
              aria-label="Filter by category"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Frequency Filter */}
          <div className="select-wrapper">
            <select
              value={selectedFrequency}
              onChange={(e) => setSelectedFrequency(e.target.value)}
              className="control-select"
              aria-label="Filter by frequency"
            >
              <option value="ALL">All Frequencies</option>
              {frequencies.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="select-wrapper">
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="control-select"
              aria-label="Filter by priority"
            >
              <option value="ALL">All Priorities</option>
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p} Priority
                </option>
              ))}
            </select>
          </div>

          {/* New Habit CTA Button */}
          <button
            type="button"
            onClick={onOpenHabitModal}
            className="btn btn-primary"
            id="btn-add-habit-cta"
          >
            <PlusCircle size={18} />
            <span>New Habit</span>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="status-chips-container">
        <span className="filter-label">Habit Status:</span>
        <div className="chips-list">
          {['ALL', 'Active', 'Paused', 'Completed', 'Archived'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`chip-btn ${selectedStatus === status ? 'chip-active' : ''}`}
            >
              {status === 'ALL' ? 'All Habits' : status}
              <span className="chip-count">
                {status === 'ALL'
                  ? stats.total
                  : status === 'Active'
                  ? stats.active
                  : status === 'Paused'
                  ? stats.paused
                  : status === 'Completed'
                  ? stats.completed
                  : stats.archived}
              </span>
            </button>
          ))}
        </div>

        {isFiltered && (
          <button type="button" onClick={clearAllFilters} className="clear-filters-link">
            Clear all filters
          </button>
        )}
      </div>

      {/* Directory Header Row */}
      <div className="directory-header-row">
        <h2 className="directory-heading">
          Daily Routines & Streaks
          <span className="records-badge">{filteredHabits.length} Habits</span>
        </h2>
        {onResetDemoData && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-demo-reset"
            title="Reset database to demo habits"
          >
            <RefreshCw size={14} /> Reset Demo Data
          </button>
        )}
      </div>

      {/* Habits Cards Grid or Skeleton Loader */}
      {isLoading ? (
        <Loader type="skeleton" />
      ) : filteredHabits.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-circle">
            <Flame size={36} className="text-muted" />
          </div>
          <h3 className="empty-title">No Habits Found</h3>
          <p className="empty-description">
            {isFiltered
              ? 'No habit routines match your search and filter parameters.'
              : 'There are currently no active habit routines in your tracker.'}
          </p>
          <div className="empty-actions-row">
            {isFiltered && (
              <button type="button" onClick={clearAllFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            )}
            <button type="button" onClick={onOpenHabitModal} className="btn btn-primary">
              <PlusCircle size={17} />
              <span>Create First Habit</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="habits-grid" id="habits-cards-container">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              onToggleDate={onToggleDate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HabitList;
